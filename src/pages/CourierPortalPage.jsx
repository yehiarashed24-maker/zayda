import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { deliveryService } from '../services/delivery.service';
import { getStoredToken, setStoredToken } from '../services/api';

const SHOW_COURIER_DEMO =
  import.meta.env.DEV ||
  import.meta.env.VITE_ENABLE_DEMO_AUTH === 'true' ||
  !import.meta.env.VITE_GOOGLE_CLIENT_ID;

const STATUS_META = {
  PENDING: { ar: 'قيد المراجعة', en: 'Pending' },
  ACCEPTED: { ar: 'مؤكد من المتجر', en: 'Accepted' },
  PREPARING: { ar: 'جاري التجهيز', en: 'Preparing' },
  READY_FOR_PICKUP: { ar: 'جاهز للاستلام من المتجر', en: 'Ready for Pickup' },
  OUT_FOR_DELIVERY: { ar: 'في الطريق للعميل', en: 'Out for Delivery' },
  DELIVERED: { ar: 'تم التسليم', en: 'Delivered' },
  CANCELLED: { ar: 'ملغي', en: 'Cancelled' },
};

export default function CourierPortalPage({ lang, onToggleLang }) {
  const isAr = lang === 'ar';
  const [courier, setCourier] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [phone, setPhone] = useState('');
  const [courierCode, setCourierCode] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [filterTab, setFilterTab] = useState('active');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadCourierOrders = useCallback(async () => {
    setLoadingOrders(true);
    setError('');
    try {
      const res = await deliveryService.listOrders();
      setOrders(res.data?.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getStoredToken('courier');
    if (!token) {
      setCheckingSession(false);
      return undefined;
    }

    authService
      .getCourierMe()
      .then((res) => {
        if (!active) return;
        const u = res.data?.user;
        if (u && u.role === 'delivery') {
          setCourier(u);
          loadCourierOrders();
        } else {
          setStoredToken('', 'courier');
        }
      })
      .catch(() => {
        if (active) setStoredToken('', 'courier');
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [loadCourierOrders]);

  useEffect(() => {
    if (!courier) return undefined;
    const interval = setInterval(() => {
      loadCourierOrders();
    }, 15000);
    const onStorage = () => loadCourierOrders();
    const onExpired = () => {
      setCourier(null);
      setOrders([]);
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('zayda:courier-expired', onExpired);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('zayda:courier-expired', onExpired);
    };
  }, [courier, loadCourierOrders]);

  const handleCourierSignIn = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const res = await authService.loginAsCourier({ phone, courierCode });
      setStoredToken(res.data.token, 'courier');
      setCourier(res.data.user);
      loadCourierOrders();
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleDemoCourierSignIn = async () => {
    setLoginError('');
    setLoginBusy(true);
    try {
      const res = await authService.loginAsCourier({
        phone: '01099887766',
        courierCode: 'ZAYDA-DELIVERY',
      });
      setStoredToken(res.data.token, 'courier');
      setCourier(res.data.user);
      loadCourierOrders();
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleCourierLogout = async () => {
    try {
      await authService.logoutCourier();
    } catch {
      // Clear local courier token regardless
    } finally {
      setStoredToken('', 'courier');
      setCourier(null);
      setOrders([]);
    }
  };

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setError('');
    try {
      await deliveryService.updateStatus(orderId, nextStatus);
      const label = STATUS_META[nextStatus]
        ? isAr
          ? STATUS_META[nextStatus].ar
          : STATUS_META[nextStatus].en
        : nextStatus;
      setToast(isAr ? `تم تحديث حالة التوصيل: ${label}` : `Order status updated: ${label}`);
      setTimeout(() => setToast(''), 3000);
      loadCourierOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  const readyCount = orders.filter((o) => o.orderStatus === 'READY_FOR_PICKUP').length;
  const activeRunCount = orders.filter((o) => o.orderStatus === 'OUT_FOR_DELIVERY').length;
  const completedCount = orders.filter((o) => o.orderStatus === 'DELIVERED').length;
  const pendingCodTotal = orders
    .filter((o) => ['READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(o.orderStatus))
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const visibleOrders = orders.filter((o) => {
    if (filterTab === 'active') {
      return !['DELIVERED', 'CANCELLED', 'REJECTED'].includes(o.orderStatus);
    }
    if (filterTab === 'completed') {
      return o.orderStatus === 'DELIVERED';
    }
    return true;
  });

  return (
    <div className="courier-portal-shell">
      {/* Dedicated Courier Portal Topbar (Completely separate from Customer Storefront) */}
      <header className="courier-topbar">
        <div className="courier-topbar-inner">
          <div className="courier-brand-group">
            <span className="courier-brand-pill" dir="ltr">
              ZAYDA COURIER
            </span>
            <span className="courier-brand-sub">
              {isAr ? 'منصة مندوبي التوصيل' : 'Delivery Operations Portal'}
            </span>
          </div>

          <div className="courier-topbar-actions">
            {courier && (
              <span className="courier-rider-chip">
                <span className="status-pulse-dot" aria-hidden="true" />
                <span>{courier.name}</span>
              </span>
            )}
            <Link to="/" className="courier-store-link">
              {isAr ? 'الموقع الرئيسي' : 'Storefront'}
            </Link>
            <button type="button" className="courier-lang-btn" onClick={onToggleLang}>
              {isAr ? 'EN' : 'عربي'}
            </button>
            {courier && (
              <button
                type="button"
                className="courier-logout-btn"
                onClick={handleCourierLogout}
              >
                {isAr ? 'خروج' : 'Sign Out'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="courier-main">
        <div className="app-container">
          {checkingSession ? (
            <p className="zayda-muted">
              {isAr ? 'جاري التحقق من جلسة المندوب...' : 'Checking courier session...'}
            </p>
          ) : !courier ? (
            <div className="courier-login-wrap">
              <div className="zayda-card courier-login-card">
                <span className="model-badge" dir="ltr">
                  COURIER ACCESS ONLY
                </span>
                <h1>{isAr ? 'تسجيل دخول مندوب التوصيل' : 'Courier Portal Sign In'}</h1>
                <p className="zayda-muted">
                  {isAr
                    ? 'هذه البوابة مخصصة لمندوبي التوصيل المعتمدين لاستلام الشحنات وتحديث حالة التوصيل للعملاء.'
                    : 'Dedicated portal for verified ZAYDA couriers to pick up and deliver assigned orders.'}
                </p>

                <form className="stack-form" onSubmit={handleCourierSignIn}>
                  <label className="field-block">
                    <span>{isAr ? 'رقم هاتف المندوب' : 'Courier Phone Number'}</span>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      className="form-input"
                      placeholder="01099887766"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>

                  <label className="field-block">
                    <span>{isAr ? 'كود تشغيل المندوب' : 'Courier Access Code'}</span>
                    <input
                      type="password"
                      required
                      dir="ltr"
                      className="form-input"
                      placeholder="ZAYDA-DELIVERY"
                      value={courierCode}
                      onChange={(e) => setCourierCode(e.target.value)}
                    />
                  </label>

                  {loginError && <div className="zayda-error-box">{loginError}</div>}

                  <button
                    type="submit"
                    className="zayda-btn zayda-btn-primary full-width"
                    disabled={loginBusy}
                  >
                    {loginBusy
                      ? isAr
                        ? 'جاري تسجيل الدخول...'
                        : 'Signing in...'
                      : isAr
                      ? 'دخول بوابة التوصيل'
                      : 'Sign In to Courier Portal'}
                  </button>
                </form>

                {SHOW_COURIER_DEMO && (
                  <div className="courier-demo-box">
                    <p className="zayda-muted">
                      {isAr
                        ? 'للتجربة الفورية في وضع الديمو (01099887766 · ZAYDA-DELIVERY):'
                        : 'Quick demo courier access (01099887766 · ZAYDA-DELIVERY):'}
                    </p>
                    <button
                      type="button"
                      className="zayda-btn zayda-btn-terracotta full-width"
                      disabled={loginBusy}
                      onClick={handleDemoCourierSignIn}
                    >
                      {isAr
                        ? 'دخول سريع كمندوب التوصيل (إسلام محمود)'
                        : 'Quick Demo Sign In (Karim / Islam Courier)'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="page-hero-strip">
                <div>
                  <h1>{isAr ? 'طلبات التوصيل المسندة إليك' : 'Assigned Delivery Runs'}</h1>
                  <p className="zayda-muted">
                    {isAr
                      ? `المندوب: ${courier.name} (${courier.phone || '01099887766'})`
                      : `Rider: ${courier.name} (${courier.phone || '01099887766'})`}
                  </p>
                </div>
                <button
                  type="button"
                  className="zayda-btn zayda-btn-outline"
                  onClick={loadCourierOrders}
                >
                  {isAr ? 'تحديث الطلبات' : 'Refresh Runs'}
                </button>
              </div>

              <div className="stats-grid">
                <div className="zayda-card stat-card">
                  <span>{isAr ? 'جاهز للاستلام' : 'Ready for Pickup'}</span>
                  <strong>{readyCount}</strong>
                </div>
                <div className="zayda-card stat-card">
                  <span>{isAr ? 'في الطريق الآن' : 'Out for Delivery'}</span>
                  <strong>{activeRunCount}</strong>
                </div>
                <div className="zayda-card stat-card">
                  <span>{isAr ? 'تم تسليمها' : 'Delivered'}</span>
                  <strong>{completedCount}</strong>
                </div>
                <div className="zayda-card stat-card">
                  <span>{isAr ? 'تحصيل نقدي نشط' : 'Active COD Total'}</span>
                  <strong>{pendingCodTotal} EGP</strong>
                </div>
              </div>

              <div className="category-tabs-bar" role="tablist">
                {[
                  { key: 'active', ar: 'النشطة الآن', en: 'Active' },
                  { key: 'completed', ar: 'المكتملة', en: 'Completed' },
                  { key: 'all', ar: 'كل الطلبات', en: 'All' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={filterTab === tab.key}
                    className={`category-tab-btn${filterTab === tab.key ? ' is-active' : ''}`}
                    onClick={() => setFilterTab(tab.key)}
                  >
                    {isAr ? tab.ar : tab.en}
                  </button>
                ))}
              </div>

              {toast && <div className="zayda-toast">{toast}</div>}
              {error && <div className="zayda-error-box">{error}</div>}
              {loadingOrders && orders.length === 0 && (
                <p className="zayda-muted">
                  {isAr ? 'جاري تحميل الطلبات...' : 'Loading delivery runs...'}
                </p>
              )}

              {!loadingOrders && visibleOrders.length === 0 && (
                <div className="zayda-card empty-state">
                  <p>
                    {isAr
                      ? 'لا توجد طلبات في هذا القسم حالياً.'
                      : 'No delivery orders in this tab right now.'}
                  </p>
                </div>
              )}

              <div className="stack-list">
                {visibleOrders.map((order) => {
                  const statusInfo = STATUS_META[order.orderStatus] || {
                    ar: order.orderStatus,
                    en: order.orderStatus,
                  };
                  const mapQuery = encodeURIComponent(order.deliveryAddress || order.store?.address || '');
                  return (
                    <article className="zayda-card courier-order-card" key={order._id}>
                      <div className="order-head">
                        <div>
                          <strong>{order.orderNumber}</strong>
                          <span className="zayda-muted"> · {order.store?.city || ''}</span>
                        </div>
                        <span className="status-badge">
                          {isAr ? statusInfo.ar : statusInfo.en}
                        </span>
                      </div>

                      <div className="courier-stops-grid">
                        <div className="courier-stop-box">
                          <span className="courier-stop-label">
                            {isAr ? '1. الاستلام من المتجر' : '1. Pickup Store'}
                          </span>
                          <strong>{order.store?.name}</strong>
                          <p className="zayda-muted">{order.store?.address}</p>
                          {order.store?.phone && (
                            <a href={`tel:${order.store.phone}`} className="courier-phone-link" dir="ltr">
                              {order.store.phone}
                            </a>
                          )}
                        </div>

                        <div className="courier-stop-box">
                          <span className="courier-stop-label">
                            {isAr ? '2. التوصيل للعميل' : '2. Drop-off Customer'}
                          </span>
                          <strong>{order.customer?.name || (isAr ? 'عميل ZAYDA' : 'ZAYDA Customer')}</strong>
                          <p className="zayda-muted">{order.deliveryAddress}</p>
                          <div className="courier-contact-row">
                            <a href={`tel:${order.customerPhone}`} className="courier-phone-link" dir="ltr">
                              {order.customerPhone}
                            </a>
                            {mapQuery && (
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                                target="_blank"
                                rel="noreferrer"
                                className="courier-map-link"
                              >
                                {isAr ? 'فتح الخريطة' : 'Open Map'}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      {order.notes && (
                        <p className="courier-order-note">
                          <strong>{isAr ? 'ملاحظات العميل:' : 'Notes:'}</strong> {order.notes}
                        </p>
                      )}

                      <div className="courier-order-footer">
                        <div className="courier-cod-box">
                          <span className="zayda-muted">
                            {isAr ? 'المبلغ المطلوب تحصيله:' : 'Collect Cash:'}
                          </span>{' '}
                          <strong>{order.totalAmount} EGP</strong>
                          <span className="zayda-muted">
                            {' '}
                            · {order.items?.length || 1}{' '}
                            {isAr ? 'منتج' : 'item(s)'}
                          </span>
                        </div>

                        <div className="inline-actions">
                          {order.orderStatus === 'READY_FOR_PICKUP' && (
                            <button
                              type="button"
                              className="zayda-btn zayda-btn-primary"
                              onClick={() => handleStatusUpdate(order._id, 'OUT_FOR_DELIVERY')}
                            >
                              {isAr ? 'تم الاستلام · ابدأ التوصيل' : 'Picked Up · Start Delivery'}
                            </button>
                          )}
                          {order.orderStatus === 'OUT_FOR_DELIVERY' && (
                            <button
                              type="button"
                              className="zayda-btn zayda-btn-terracotta"
                              onClick={() => handleStatusUpdate(order._id, 'DELIVERED')}
                            >
                              {isAr ? 'تأكيد التسليم للعميل' : 'Confirm Delivered'}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="courier-footer">
        <div className="app-container courier-footer-inner">
          <span>ZAYDA Courier Operations</span>
          <span>{isAr ? 'بوابة التوصيل المستقلة' : 'Dedicated Delivery Portal'}</span>
        </div>
      </footer>
    </div>
  );
}
