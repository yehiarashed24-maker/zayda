import { useLocationFilter } from '../context/LocationContext';

const STATUS_COPY = {
  detecting: {
    arTitle: 'جاري تحديد موقعك...',
    enTitle: 'Detecting your location...',
    arDesc: 'نحدد منطقتك تلقائياً لعرض أقرب المتاجر والعروض السريعة.',
    enDesc: 'Checking your location for local fast-delivery offers.',
  },
  granted: {
    arDesc: (name) => `تظهر المتاجر والعروض داخل ${name} بناءً على موقعك الحالي.`,
    enDesc: (name) => `Showing stores and offers in ${name} based on your location.`,
  },
  manual: {
    arDesc: (name) => `تظهر المتاجر والعروض المتاحة داخل ${name}.`,
    enDesc: (name) => `Showing stores and offers available in ${name}.`,
  },
  denied: {
    arTitle: 'نطاق العرض: كل مصر',
    enTitle: 'Showing all of Egypt',
    arDesc: 'لم يتم السماح بالوصول للموقع، ويمكنك التبديل أو إعادة الطلب من قائمة الموقع أعلى الصفحة.',
    enDesc: 'Location access was declined; showing all stores and products across Egypt.',
  },
  unavailable: {
    arTitle: 'نطاق العرض: كل مصر',
    enTitle: 'Showing all of Egypt',
    arDesc: 'تعذر تحديد الموقع تلقائياً، لذا تظهر جميع المتاجر والمنتجات في مصر.',
    enDesc: 'Location could not be detected automatically; showing all offers across Egypt.',
  },
  outside_zone: {
    arTitle: 'نطاق العرض: كل مصر',
    enTitle: 'Showing all of Egypt',
    arDesc: 'موقعك خارج المحافظات المفعلة حالياً، لذا تظهر جميع العروض المتاحة.',
    enDesc: 'Your area is outside current city hubs; showing all available items across Egypt.',
  },
  all_override: {
    arTitle: 'نطاق التصفح: كل مصر',
    enTitle: 'Browsing: All Egypt',
    arDesc: 'تظهر جميع المتاجر والمنتجات المتاحة في مصر.',
    enDesc: 'Showing all active stores and offers across Egypt.',
  },
};

/**
 * Displays the active location scope cleanly; manual selection and retries live in the Header dropdown.
 */
export default function LocationStatusBanner({ lang }) {
  const isAr = lang === 'ar';
  const { locationStatus, currentLocation, showAllEgypt } = useLocationFilter();
  const copy = STATUS_COPY[locationStatus] || STATUS_COPY.unavailable;
  const isCityScoped = locationStatus === 'granted' || locationStatus === 'manual';

  const title = isCityScoped
    ? isAr
      ? `نطاق العرض: ${currentLocation.ar}`
      : `Area: ${currentLocation.en}`
    : isAr
    ? copy.arTitle
    : copy.enTitle;

  const desc = isCityScoped
    ? isAr
      ? copy.arDesc(currentLocation.ar)
      : copy.enDesc(currentLocation.en)
    : isAr
    ? copy.arDesc
    : copy.enDesc;

  return (
    <div className="zayda-notice location-notice-bar">
      <div>
        <strong>{title}</strong>
        <p className="zayda-muted" style={{ marginTop: 2 }}>
          {desc}
        </p>
      </div>

      {isCityScoped && (
        <button type="button" className="zayda-btn zayda-btn-outline" onClick={showAllEgypt}>
          {isAr ? 'عرض كل مصر' : 'Show All Egypt'}
        </button>
      )}
    </div>
  );
}
