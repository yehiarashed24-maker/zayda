import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { storeService } from '../services/store.service';

export default function StoreDetailPage({ lang }) {
  const isAr = lang === 'ar';
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([storeService.getById(id), storeService.getProducts(id)])
      .then(([storeRes, prodRes]) => {
        setStore(storeRes.data.store);
        setReviews(storeRes.data.reviews || []);
        setProducts(prodRes.data.items || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="app-page">
        <div className="app-container">
          <p className="zayda-muted">{isAr ? 'جاري التحميل...' : 'Loading store...'}</p>
        </div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="app-page">
        <div className="app-container">
          <div className="zayda-error-box">{error || 'Store not found'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <div className="app-container">
        <div className="zayda-card store-header-card">
          <h1>{store.name}</h1>
          <p className="zayda-muted">{store.description}</p>
          <p>
            {store.address}, {store.city} · {store.openingHours} ·{' '}
            {isAr ? `التقييم ${store.averageRating || 0}/5` : `Rated ${store.averageRating || 0}/5`}
          </p>
        </div>

        <h2 className="section-sub-heading">{isAr ? 'العروض المتاحة' : 'Available Offers'}</h2>
        <div className="product-grid">
          {products.map((p) => (
            <Link to={`/products/${p._id}`} className="zayda-card product-card" key={p._id}>
              <img
                src={p.images?.[0] || '/assets/gallery-box.jpg'}
                alt={p.name}
                className="product-img"
              />
              <div className="product-card-body">
                <h3>{p.name}</h3>
                <div className="price-row">
                  <strong className="price-now">{p.discountedPrice} EGP</strong>
                  <span className="price-was">{p.originalPrice} EGP</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <h2 className="section-sub-heading">{isAr ? 'تقييمات العملاء' : 'Customer Reviews'}</h2>
        {reviews.length === 0 ? (
          <p className="zayda-muted">{isAr ? 'لا توجد تقييمات بعد.' : 'No reviews yet.'}</p>
        ) : (
          <div className="stack-list">
            {reviews.map((r) => (
              <div className="zayda-card" key={r._id}>
                <strong>{r.customer?.name || 'Customer'}</strong> ({r.rating}/5)
                <p>{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
