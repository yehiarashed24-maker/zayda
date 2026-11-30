import { Link } from 'react-router-dom';

const FAST_FOOD_CATEGORIES = new Set(['meals', 'bakery', 'pastries', 'beverages']);

export default function ProductCard({ product, lang = 'ar', onAdd }) {
  const isAr = lang === 'ar';
  const savings = Math.max(0, Math.round((product.originalPrice || 0) - (product.discountedPrice || 0)));
  const isLowStock = product.quantityAvailable > 0 && product.quantityAvailable <= 10;
  const isFastOrder = FAST_FOOD_CATEGORIES.has(product.category);

  return (
    <article className="zayda-card product-card">
      <Link to={`/products/${product._id}`} className="product-img-wrap">
        <img
          src={product.images?.[0] || '/assets/gallery-box.jpg'}
          alt={product.name}
          className="product-img"
          loading="lazy"
        />
        {product.discountPercentage > 0 && (
          <span className="discount-tag">-{product.discountPercentage}%</span>
        )}
      </Link>

      <div className="product-card-body">
        <p className="product-store-meta">
          <span>{product.store?.name || 'ZAYDA'}</span>
          {product.store?.city && (
            <>
              <span aria-hidden="true">·</span>
              <span>{product.store.city}</span>
            </>
          )}
        </p>

        <Link to={`/products/${product._id}`} className="product-title-link">
          <h3 className="product-card-title">{product.name}</h3>
        </Link>

        <div className="price-savings-row">
          <div className="price-row">
            <strong className="price-now">
              {product.discountedPrice} {isAr ? 'ج.م' : 'EGP'}
            </strong>
            <span className="price-was">
              {product.originalPrice} {isAr ? 'ج.م' : 'EGP'}
            </span>
          </div>
          {savings > 0 && (
            <span className="product-savings-tag">
              {isAr ? `وفّر ${savings} ج.م` : `Save ${savings} EGP`}
            </span>
          )}
        </div>

        <p className={`stock-meta${isLowStock ? ' stock-low' : ''}`}>
          {isLowStock
            ? isAr
              ? `متبقي ${product.quantityAvailable} فقط`
              : `Only ${product.quantityAvailable} left`
            : isAr
            ? `المتاح: ${product.quantityAvailable} قطعة`
            : `${product.quantityAvailable} available`}
          {isFastOrder && product.store?.city && (
            <span>
              {' · '}
              {isAr ? `توصيل سريع داخل ${product.store.city}` : `Fast local in ${product.store.city}`}
            </span>
          )}
          {!isFastOrder && product.expiryDate && (
            <span>
              {` · ${isAr ? 'الصلاحية' : 'Exp'} ${new Date(product.expiryDate).toLocaleDateString(
                isAr ? 'ar-EG' : 'en-GB',
                { day: 'numeric', month: 'short' }
              )}`}
            </span>
          )}
        </p>

        {onAdd && (
          <button
            type="button"
            className="zayda-btn zayda-btn-primary full-width product-add-btn"
            onClick={() => onAdd(product)}
          >
            {isAr ? 'أضف إلى السلة' : 'Add to Cart'}
          </button>
        )}
      </div>
    </article>
  );
}
