import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/order.service';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function CartCheckoutPage({ lang }) {
  const isAr = lang === 'ar';
  const navigate = useNavigate();
  const { items, storeName, storeCity, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const [deliveryFeeConfig, setDeliveryFeeConfig] = useState(25);
  const [deliveryMethod, setDeliveryMethod] = useState('DELIVERY');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Stable idempotency key per checkout attempt to prevent duplicate orders
  const idempotencyKeyRef = useRef(`zayda-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

  useEffect(() => {
    orderService
      .getCheckoutConfig()
      .then((res) => setDeliveryFeeConfig(Number(res.data?.defaultDeliveryFee ?? 25)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.phone && !customerPhone) {
      setCustomerPhone(user.phone);
    }
  }, [user, customerPhone]);

  const deliveryFee = deliveryMethod === 'DELIVERY' ? deliveryFeeConfig : 0;
  const estimatedTotal = Number((subtotal + deliveryFee).toFixed(2));

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await orderService.create({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        deliveryMethod,
        deliveryAddress: deliveryMethod === 'DELIVERY' ? deliveryAddress : '',
        customerPhone,
        notes,
        paymentMethod: deliveryMethod === 'DELIVERY' ? 'CASH_ON_DELIVERY' : 'CASH_ON_PICKUP',
        idempotencyKey: idempotencyKeyRef.current,
      });

      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
      idempotencyKeyRef.current = `zayda-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="app-page">
        <div className="app-container">
          <div className="zayda-card empty-state">
            <h2>{isAr ? 'سلتك فارغة حالياً' : 'Your cart is empty'}</h2>
            <Link to="/marketplace" className="zayda-btn zayda-btn-terracotta">
              {isAr ? 'تصفح العروض' : 'Browse Offers'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <div className="app-container">
        <h1>{isAr ? 'السلة وإتمام الطلب' : 'Cart & Checkout'}</h1>
        <p className="zayda-muted">
          {isAr
            ? `الطلب من متجر: ${storeName}${storeCity ? ` (${storeCity})` : ''}`
            : `Ordering from: ${storeName}${storeCity ? ` (${storeCity})` : ''}`}
        </p>
        {storeCity && (
          <div className="zayda-notice">
            {isAr
              ? `التوصيل السريع لهذا الطلب متاح داخل نطاق ${storeCity} أو الاستلام المباشر من المتجر.`
              : `Fast delivery for this order operates within ${storeCity}, or choose free store pickup.`}
          </div>
        )}

        <div className="checkout-grid">
          <div className="stack-list">
            {items.map((item) => (
              <div className="zayda-card cart-row" key={item.productId}>
                <img src={item.image} alt={item.name} className="cart-thumb" />
                <div className="cart-info">
                  <strong>{item.name}</strong>
                  <p className="price-now">{item.discountedPrice} EGP</p>
                </div>
                <div className="qty-controls">
                  <button
                    type="button"
                    className="zayda-btn zayda-btn-outline"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    className="zayda-btn zayda-btn-outline"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="zayda-btn zayda-btn-outline"
                    onClick={() => removeItem(item.productId)}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="zayda-card">
            <h3>{isAr ? 'تفاصيل الاستلام والدفع' : 'Fulfillment & Payment'}</h3>

            {!isAuthenticated ? (
              <div className="auth-inline">
                <p className="zayda-muted">
                  {isAr ? 'سجّل الدخول بحساب Google لإتمام طلبك.' : 'Sign in with Google to place your order.'}
                </p>
                <GoogleSignInButton lang={lang} />
              </div>
            ) : (
              <form className="stack-form" onSubmit={handlePlaceOrder}>
                <div className="inline-actions">
                  <button
                    type="button"
                    className={`zayda-btn ${
                      deliveryMethod === 'DELIVERY' ? 'zayda-btn-primary' : 'zayda-btn-outline'
                    }`}
                    onClick={() => setDeliveryMethod('DELIVERY')}
                  >
                    {isAr ? `توصيل (${deliveryFeeConfig} ج.م)` : `Delivery (${deliveryFeeConfig} EGP)`}
                  </button>
                  <button
                    type="button"
                    className={`zayda-btn ${
                      deliveryMethod === 'PICKUP' ? 'zayda-btn-primary' : 'zayda-btn-outline'
                    }`}
                    onClick={() => setDeliveryMethod('PICKUP')}
                  >
                    {isAr ? 'استلام من المتجر (مجاناً)' : 'Pickup (Free)'}
                  </button>
                </div>

                {deliveryMethod === 'DELIVERY' && (
                  <label className="field-block">
                    <span>{isAr ? 'عنوان التوصيل' : 'Delivery Address'}</span>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                    />
                  </label>
                )}

                <label className="field-block">
                  <span>{isAr ? 'رقم الهاتف' : 'Phone Number'}</span>
                  <input
                    type="tel"
                    required
                    className="form-input"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </label>

                <label className="field-block">
                  <span>{isAr ? 'ملاحظات إضافية' : 'Notes'}</span>
                  <input
                    type="text"
                    className="form-input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>

                <div className="summary-lines">
                  <p>
                    <span>{isAr ? 'طريقة الدفع:' : 'Payment:'}</span>
                    <strong>
                      {deliveryMethod === 'DELIVERY'
                        ? isAr
                          ? 'الدفع عند الاستلام (كاش)'
                          : 'Cash on Delivery'
                        : isAr
                        ? 'الدفع عند الاستلام من المتجر'
                        : 'Cash on Pickup'}
                    </strong>
                  </p>
                  <p>
                    <span>{isAr ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                    <strong>{subtotal} EGP</strong>
                  </p>
                  <p>
                    <span>{isAr ? 'التوصيل:' : 'Delivery Fee:'}</span>
                    <strong>{deliveryFee} EGP</strong>
                  </p>
                  <p className="summary-total">
                    <span>{isAr ? 'الإجمالي:' : 'Total:'}</span>
                    <strong>{estimatedTotal} EGP</strong>
                  </p>
                </div>

                {error && <div className="zayda-error-box">{error}</div>}

                <button
                  type="submit"
                  className="zayda-btn zayda-btn-terracotta full-width"
                  disabled={submitting}
                >
                  {submitting
                    ? isAr
                      ? 'جاري تأكيد الطلب...'
                      : 'Placing order...'
                    : isAr
                    ? 'تأكيد الطلب الآن'
                    : 'Confirm Order'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
