import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export const EGYPT_LOCATIONS = [
  { value: '', ar: 'كل مصر', en: 'All Egypt' },
  { value: 'القاهرة', ar: 'القاهرة', en: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { value: 'الجيزة', ar: 'الجيزة', en: 'Giza', lat: 30.0131, lng: 31.14 },
  { value: 'الإسكندرية', ar: 'الإسكندرية', en: 'Alexandria', lat: 31.2001, lng: 29.9187 },
  { value: 'المنصورة', ar: 'المنصورة', en: 'Mansoura', lat: 31.0409, lng: 31.3785 },
];

const MAX_ZONE_RADIUS_KM = 75;

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function resolveZoneFromCoords(latitude, longitude) {
  const zones = EGYPT_LOCATIONS.filter((loc) => typeof loc.lat === 'number');
  let nearest = null;
  let minDistance = Infinity;

  for (const zone of zones) {
    const dist = haversineKm(latitude, longitude, zone.lat, zone.lng);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = zone;
    }
  }

  if (nearest && minDistance <= MAX_ZONE_RADIUS_KM) {
    return { city: nearest.value, status: 'granted' };
  }

  return { city: '', status: 'outside_zone' };
}

const LocationContext = createContext(null);

let inFlightAutoGeo = null;

function requestBrowserPosition({ fromUser = false } = {}) {
  if (!fromUser && inFlightAutoGeo) {
    return inFlightAutoGeo;
  }

  const promise = new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position),
      (err) => reject(err),
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: fromUser ? 0 : 60000,
      }
    );
  }).finally(() => {
    if (!fromUser) {
      inFlightAutoGeo = null;
    }
  });

  if (!fromUser) {
    inFlightAutoGeo = promise;
  }

  return promise;
}

export function LocationProvider({ children }) {
  const [city, setCity] = useState('');
  const [locationPromptBlocked, setLocationPromptBlocked] = useState(false);
  const [locationStatus, setLocationStatus] = useState(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'detecting' : 'unavailable'
  );
  const requestIdRef = useRef(0);

  const detectLocation = useCallback(async ({ fromUser = false } = {}) => {
    setLocationPromptBlocked(false);

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setCity('');
      setLocationStatus('unavailable');
      return { ok: false, reason: 'unavailable' };
    }

    const requestId = ++requestIdRef.current;
    setLocationStatus('detecting');

    try {
      const position = await requestBrowserPosition({ fromUser });
      if (requestId !== requestIdRef.current) return { ok: false, reason: 'stale' };
      const resolved = resolveZoneFromCoords(
        position.coords.latitude,
        position.coords.longitude
      );
      setCity(resolved.city);
      setLocationStatus(resolved.status);
      setLocationPromptBlocked(false);
      return { ok: true, city: resolved.city, status: resolved.status };
    } catch (err) {
      if (requestId !== requestIdRef.current) return { ok: false, reason: 'stale' };
      setCity('');
      const isDenied = err?.code === 1;
      setLocationStatus(isDenied ? 'denied' : 'unavailable');
      if (fromUser && isDenied) {
        setLocationPromptBlocked(true);
      }
      return { ok: false, reason: isDenied ? 'denied' : 'unavailable' };
    }
  }, []);

  const clearPromptBlocked = useCallback(() => {
    setLocationPromptBlocked(false);
  }, []);

  const selectCity = useCallback((cityValue) => {
    requestIdRef.current += 1;
    const matched = EGYPT_LOCATIONS.find((l) => l.value === cityValue);
    const nextCity = matched ? matched.value : '';
    setCity(nextCity);
    setLocationStatus(nextCity === '' ? 'all_override' : 'manual');
    setLocationPromptBlocked(false);
  }, []);

  const showAllEgypt = useCallback(() => {
    requestIdRef.current += 1;
    setCity('');
    setLocationStatus('all_override');
    setLocationPromptBlocked(false);
  }, []);

  useEffect(() => {
    detectLocation();
    return () => {
      requestIdRef.current += 1;
    };
  }, [detectLocation]);

  const value = useMemo(() => {
    const current = EGYPT_LOCATIONS.find((l) => l.value === city) || EGYPT_LOCATIONS[0];
    return {
      city,
      locationStatus,
      locationPromptBlocked,
      isAllEgypt: city === '',
      currentLocation: current,
      locations: EGYPT_LOCATIONS,
      detectLocation,
      selectCity,
      showAllEgypt,
      clearPromptBlocked,
    };
  }, [
    city,
    locationStatus,
    locationPromptBlocked,
    detectLocation,
    selectCity,
    showAllEgypt,
    clearPromptBlocked,
  ]);

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocationFilter() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationFilter must be used within LocationProvider');
  return ctx;
}
