import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { storeService } from '../services/store.service';
import { STORE_CATEGORY_LABELS } from '../i18n/translations';
import { useLocationFilter } from '../context/LocationContext';
import LocationStatusBanner from '../components/LocationStatusBanner';

export default function StoresPage({ lang }) {
  const isAr = lang === 'ar';
  const { city, currentLocation, isAllEgypt, showAllEgypt } = useLocationFilter();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    storeService
      .list({ limit: 12, city })
      .then((res) => setStores(res.data.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [city]);

  return (
    <div className="app-page">
      <div className="app-container">
        <div className="page-hero-strip">
          <div>
            <h1>
              {isAr ? `المتاجر (${currentLocation.ar})` : `Stores (${currentLocation.en})`}
            </h1>
            <p className="zayda-muted">
              {isAllEgypt
                ? isAr
                  ? 'تصفح المتاجر في القاهرة، الجيزة، الإسكندرية، والمنصورة'
                  : 'Stores across Cairo, Giza, Alexandria, and Mansoura'
                : isAr
                ? `متاجر ${currentLocation.ar} حسب موقعك`
                : `Stores near your location in ${currentLocation.en}`}
            </p>
          </div>
          <Link to="/marketplace" className="zayda-btn zayda-btn-terracotta">
            {isAr ? 'تصفح كل المنتجات' : 'Browse All Products'}
          </Link>
        </div>

        <LocationStatusBanner lang={lang} />

        {loading && <p className="zayda-muted">{isAr ? 'جاري التحميل...' : 'Loading stores...'}</p>}
        {error && <div className="zayda-error-box">{error}</div>}

        {!loading && !error && stores.length === 0 && (
          <div className="zayda-card empty-state">
            <h3>{isAr ? 'لا توجد متاجر في هذه المنطقة حالياً' : 'No stores in this area right now'}</h3>
            <button type="button" className="zayda-btn zayda-btn-outline" onClick={showAllEgypt}>
              {isAr ? 'عرض متاجر كل مصر' : 'Show All Egypt Stores'}
            </button>
          </div>
        )}

        <div className="stores-showcase-grid">
          {stores.map((s) => {
            const cat = STORE_CATEGORY_LABELS[s.category];
            return (
              <Link to={`/stores/${s._id}`} className="zayda-card flagship-store-card" key={s._id}>
                <div className="store-logo-stage">
                  <img
                    src={s.logo || s.coverImage || '/assets/stores/logo-market.jpg'}
                    alt={s.name}
                    className="store-logo-img"
                  />
                </div>

                <div className="flagship-store-body">
                  <div className="store-meta-top">
                    <span className="model-badge">{cat ? (isAr ? cat.ar : cat.en) : s.category}</span>
                    <div className="store-status-group">
                      <span className="store-rating-text">
                        {(s.averageRating || 4.8).toFixed(1)} / 5
                      </span>
                      <span className="store-open-dot">
                        <span className="status-pulse-dot" aria-hidden="true" />
                        {isAr ? 'متاح الآن' : 'Open'}
                      </span>
                    </div>
                  </div>

                  <h2 className="flagship-store-name">{s.name}</h2>
                  <p className="flagship-store-desc">{s.description}</p>

                  <div className="flagship-store-footer">
                    <span>
                      {s.city} · {s.openingHours}
                    </span>
                    <strong className="store-cta-text">
                      {isAr ? 'عرض العروض' : 'View Offers'}
                    </strong>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
