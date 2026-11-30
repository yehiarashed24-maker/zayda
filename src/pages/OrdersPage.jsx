import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/order.service';
import OrderTrackingTimeline, { getStatusLabel } from '../components/OrderTrackingTimeline';

export default function OrdersPage({ lang }) {
  const isAr = lang === 'ar';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewOrderId, setReviewOrderId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [message, setMessage] = useState('');

  const loadOrders = useCallback((silent = false) => {
    if (!silent) setLoading(true);
    orderService
      .listMyOrders()
      .then((res) => setOrders(res.data.items || []))
      .catch((err) => setError(err.message))
      .finally(() => {
        if (!silent) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadOrders(false);
  }, [loadOrders]);

  useEffect(() => {
    const hasActive = orders.some(
      (o) => !['DELIVERED', 'CANCELLED', 'REJECTED'].includes(o.orderStatus)
    );
    const onStorage = () => loadOrders(true);
    window.addEventListener('storage', onStorage);

    if (!hasActive) {
      return () => window.removeEventListener('storage', onStorage);
    }

    const timer = setInterval(() => loadOrders(true), 10000);
    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', onStorage);
    };
  }, [orders, loadOrders]);

  const handleCancel = async (orderId) => {
    try {
      await orderService.cancel(orderId);
      setMessage(isAr ? 'تم إلغاء الطلب وإعادة المخزون' : 'Order cancelled');
      loadOrders(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await orderService.submitReview({
        orderId: reviewOrderId,
        rating: reviewRating,
        comment: reviewComment,
      });
      setMessage(isAr ? 'تم إرسال التقييم' : 'Review submitted');
      setReviewOrderId(null);
      setReviewComment('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-page">
      <div className="app-container">
        <div className="page-hero-strip">
          <div>
            <h1>{isAr ? 'طلباتي وتتبع الحالة' : 'My Orders & Live Tracking'}</h1>
            <p className="zayda-muted">
              {isAr
                ? 'تحديث مباشر لمراحل تجهيز وتوصيل طلباتك وبيانات المندوب'
                : 'Live status timeline and courier details for your orders'}
            </p>
          </div>
          <button
            type="button"
            className="zayda-btn zayda-btn-outline"
            onClick={() => loadOrders(true)}
          >
            {isAr ? 'تحديث التتبع' : 'Refresh Status'}
          </button>
        </div>

        {message && <div className="zayda-toast">{message}</div>}
        {error && <div className="zayda-error-box">{error}</div>}
        {loading && <p className="zayda-muted">{isAr ? 'جاري التحميل...' : 'Loading orders...'}</p>}

        {!loading && orders.length === 0 && (
          <div className="zayda-card empty-state">
            <p>{isAr ? 'لم تقم بأي طلبات بعد.' : 'You have not placed any orders yet.'}</p>
            <Link to="/marketplace" className="zayda-btn zayda-btn-terracotta">
              {isAr ? 'تصفح السوق' : 'Browse Marketplace'}
            </Link>
          </div>
        )}

        <div className="stack-list">
          {orders.map((order) => (
            <article className="zayda-card" key={order._id}>
              <div className="order-head">
                <div>
                  <strong>{order.orderNumber}</strong> · {order.store?.name}
                </div>
                <span className="status-badge">{getStatusLabel(order.orderStatus, isAr)}</span>
              </div>

              <OrderTrackingTimeline order={order} lang={lang} />

              <ul className="order-items-list">
                {order.items.map((item, i) => (
                  <li key={i}>
                    {item.productNameSnapshot} × {item.quantity} · {item.subtotal} EGP
                  </li>
                ))}
              </ul>

              <p className="zayda-muted">
                {order.deliveryMethod === 'PICKUP'
                  ? isAr
                    ? 'استلام من المتجر'
                    : 'Store Pickup'
                  : isAr
                  ? `توصيل إلى: ${order.deliveryAddress}`
                  : `Deliver to: ${order.deliveryAddress}`}{' '}
                · <strong>{order.totalAmount} EGP</strong>
              </p>

              <div className="inline-actions">
                {order.orderStatus === 'PENDING' && (
                  <button
                    type="button"
                    className="zayda-btn zayda-btn-outline"
                    onClick={() => handleCancel(order._id)}
                  >
                    {isAr ? 'إلغاء الطلب' : 'Cancel Order'}
                  </button>
                )}

                {order.orderStatus === 'DELIVERED' && (
                  <button
                    type="button"
                    className="zayda-btn zayda-btn-primary"
                    onClick={() => setReviewOrderId(order._id)}
                  >
                    {isAr ? 'تقييم المتجر' : 'Review Store'}
                  </button>
                )}
              </div>

              {reviewOrderId === order._id && (
                <form className="stack-form review-box" onSubmit={handleReviewSubmit}>
                  <select
                    className="form-input"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={isAr ? 'اكتب تقييمك للمتجر...' : 'Write your review...'}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                  <button type="submit" className="zayda-btn zayda-btn-terracotta">
                    {isAr ? 'إرسال التقييم' : 'Submit Review'}
                  </button>
                </form>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
