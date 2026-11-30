import { useEffect, useState } from 'react';
import { deliveryService } from '../services/delivery.service';

export default function DeliveryDashboardPage({ lang }) {
  const isAr = lang === 'ar';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadOrders = () => {
    setLoading(true);
    deliveryService
      .listOrders()
      .then((res) => setOrders(res.data.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatus = async (orderId, status) => {
    try {
      await deliveryService.updateStatus(orderId, status);
      setToast(isAr ? `تم تحديث حالة التوصيل إلى ${status}` : `Updated to ${status}`);
      loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-page">
      <div className="app-container">
        <h1>{isAr ? 'لوحة مندوب التوصيل' : 'Delivery Dashboard'}</h1>
        {toast && <div className="zayda-toast">{toast}</div>}
        {error && <div className="zayda-error-box">{error}</div>}
        {loading && <p className="zayda-muted">{isAr ? 'جاري التحميل...' : 'Loading assigned orders...'}</p>}

        {!loading && orders.length === 0 && (
          <div className="zayda-card empty-state">
            <p>{isAr ? 'لا توجد طلبات مسندة إليك حالياً.' : 'No orders currently assigned to you.'}</p>
          </div>
        )}

        <div className="stack-list">
          {orders.map((order) => (
            <article className="zayda-card" key={order._id}>
              <div className="order-head">
                <strong>{order.orderNumber}</strong>
                <span className="status-badge">{order.orderStatus}</span>
              </div>
              <p>
                <strong>{isAr ? 'الاستلام من:' : 'Pickup from:'}</strong> {order.store?.name} ·{' '}
                {order.store?.address}
              </p>
              <p>
                <strong>{isAr ? 'التوصيل إلى:' : 'Deliver to:'}</strong> {order.deliveryAddress} (
                {order.customerPhone})
              </p>
              <p className="zayda-muted">
                {order.paymentMethod} · <strong>{order.totalAmount} EGP</strong>
              </p>
              <div className="inline-actions">
                {order.orderStatus === 'READY_FOR_PICKUP' && (
                  <button
                    type="button"
                    className="zayda-btn zayda-btn-primary"
                    onClick={() => handleStatus(order._id, 'OUT_FOR_DELIVERY')}
                  >
                    {isAr ? 'خارج للتوصيل' : 'Out for Delivery'}
                  </button>
                )}
                {order.orderStatus === 'OUT_FOR_DELIVERY' && (
                  <button
                    type="button"
                    className="zayda-btn zayda-btn-terracotta"
                    onClick={() => handleStatus(order._id, 'DELIVERED')}
                  >
                    {isAr ? 'تم التسليم بنجاح' : 'Mark Delivered'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
