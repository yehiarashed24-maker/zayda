import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productService } from '../services/product.service';
import { useCart } from '../context/CartContext';

export default function ProductDetailPage({ lang }) {
  const isAr = lang === 'ar';
  const { id } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [conflict, setConflict] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    setNotice('');
    setConflict(null);
    productService
      .getById(id)
      .then((res) => setProduct(res.data.product))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = (replaceStore = false) => {
    const res = addItem(product, qty, { replaceStore });
    if (res.conflict) {
      setConflict(res.currentStoreName);
      return;
    }
    setConflict(null);
    setNotice(isAr ? 'تمت الإضافة إلى السلة' : 'Added to cart');
  };

  if (loading) {
    return (
      <div className="app-page">
        <div className="app-container">
          <p className="zayda-muted">{isAr ? 'جاري التحميل...' : 'Loading product...'}</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="app-page">
        <div className="app-container">
          <div className="zayda-error-box">{error || 'Product not found'}</div>
          <Link to="/marketplace" className="zayda-btn zayda-btn-outline">
            {isAr ? 'العودة للسوق' : 'Back to Marketplace'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <div className="app-container">
        <Link to="/marketplace" className="back-link">
          {isAr ? 'العودة للسوق' : 'Back to Marketplace'}
        </Link>

        <div className="detail-grid zayda-card">
          <div className="detail-media">
            <img
              src={product.images?.[0] || '/assets/gallery-box.jpg'}
              alt={product.name}
              className="detail-img"
            />
          </div>

          <div className="detail-info">
            <span className="model-badge">
              {product.productType === 'END_OF_DAY_SURPLUS'
                ? isAr
                  ? 'فائض نهاية اليوم'
                  : 'End-of-Day Surplus'
                : isAr
                ? 'منتج قريب الصلاحية'
                : 'Near-Expiry Product'}
            </span>
            <h1>{product.name}</h1>
            <p className="zayda-muted">{product.description}</p>

            <div className="price-row large-price">
              <strong className="price-now">{product.discountedPrice} EGP</strong>
              <span className="price-was">{product.originalPrice} EGP</span>
              <span className="discount-inline">-{product.discountPercentage}%</span>
            </div>

            <div className="meta-list">
              <p>
                <strong>{isAr ? 'المتجر:' : 'Store:'}</strong>{' '}
                <Link to={`/stores/${product.store?._id}`}>{product.store?.name}</Link> ({product.store?.city})
              </p>
              <p>
                <strong>{isAr ? 'الكمية المتاحة:' : 'Available Stock:'}</strong> {product.quantityAvailable}
              </p>
              {product.expiryDate && (
                <p>
                  <strong>{isAr ? 'تاريخ الصلاحية:' : 'Expiry Date:'}</strong>{' '}
                  {new Date(product.expiryDate).toLocaleDateString()}
                </p>
              )}
              {product.pickupDeadline && (
                <p>
                  <strong>{isAr ? 'آخر موعد للاستلام:' : 'Pickup Deadline:'}</strong>{' '}
                  {new Date(product.pickupDeadline).toLocaleString()}
                </p>
              )}
              <p>
                <strong>{isAr ? 'تعليمات الحفظ:' : 'Storage Instructions:'}</strong>{' '}
                {product.storageInstructions || (isAr ? 'غير محددة من التاجر' : 'Not specified by merchant')}
              </p>
              <p>
                <strong>{isAr ? 'مسببات الحساسية:' : 'Allergens:'}</strong>{' '}
                {product.allergens?.length
                  ? product.allergens.join(', ')
                  : isAr
                  ? 'غير محددة من التاجر'
                  : 'Not specified by merchant'}
              </p>
            </div>

            {conflict && (
              <div className="zayda-notice">
                <p>
                  {isAr
                    ? `السلة تحتوي على منتجات من "${conflict}". استبدال السلة؟`
                    : `Your cart currently has items from "${conflict}". Replace cart?`}
                </p>
                <button
                  type="button"
                  className="zayda-btn zayda-btn-terracotta"
                  onClick={() => handleAdd(true)}
                >
                  {isAr ? 'استبدال وإضافة' : 'Replace & Add'}
                </button>
              </div>
            )}

            {notice && <div className="zayda-toast">{notice}</div>}

            <div className="qty-action-row">
              <input
                type="number"
                min="1"
                max={product.quantityAvailable}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="form-input qty-input"
              />
              <button
                type="button"
                className="zayda-btn zayda-btn-terracotta"
                disabled={product.quantityAvailable < 1}
                onClick={() => handleAdd(false)}
              >
                {isAr ? 'أضف إلى السلة' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
