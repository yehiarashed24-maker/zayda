import { useEffect, useState } from 'react';
import { adminService } from '../services/admin.service';

export default function AdminDashboardPage({ lang }) {
  const isAr = lang === 'ar';
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState({
    commissionPercent: 15,
    defaultDeliveryFee: 25,
    courierCost: 15,
  });
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    setError('');
    try {
      const [sRes, appRes, uRes, oRes, setRes] = await Promise.all([
        adminService.getStats(),
        adminService.listApplications(),
        adminService.listUsers(),
        adminService.listOrders(),
        adminService.getSettings(),
      ]);
      setStats(sRes.data.stats);
      setApplications(appRes.data.items || []);
      setUsers(uRes.data.items || []);
      setOrders(oRes.data.items || []);
      if (setRes.data.settings) setSettings(setRes.data.settings);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const deliveryUsers = users.filter((u) => u.role === 'delivery' && u.isActive);

  const handleDecision = async (storeId, status) => {
    try {
      await adminService.reviewApplication(storeId, { status });
      setToast(`Application ${status}`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAssignDelivery = async (orderId, deliveryPersonId) => {
    if (!deliveryPersonId) return;
    try {
      await adminService.assignDelivery(orderId, deliveryPersonId);
      setToast(isAr ? 'تم تعيين مندوب التوصيل.' : 'Delivery person assigned.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateSettings({
        commissionPercent: Number(settings.commissionPercent),
        defaultDeliveryFee: Number(settings.defaultDeliveryFee),
        courierCost: Number(settings.courierCost),
      });
      setToast(isAr ? 'تم تحديث إعدادات المنصة.' : 'Platform settings updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleUserActive = async (u) => {
    try {
      await adminService.updateUser(u.id, { isActive: !u.isActive });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-page">
      <div className="app-container">
        <h1>{isAr ? 'لوحة إدارة ZAYDA' : 'ZAYDA Admin Dashboard'}</h1>
        {toast && <div className="zayda-toast">{toast}</div>}
        {error && <div className="zayda-error-box">{error}</div>}

        {stats && (
          <div className="stats-grid">
            <div className="zayda-card stat-card">
              <span>{isAr ? 'المستخدمون' : 'Users'}</span>
              <strong>{stats.totalUsers}</strong>
            </div>
            <div className="zayda-card stat-card">
              <span>{isAr ? 'طلبات تجار معلقة' : 'Pending Merchants'}</span>
              <strong>{stats.pendingApplications}</strong>
            </div>
            <div className="zayda-card stat-card">
              <span>{isAr ? 'إجمالي قيمة الطلبات' : 'Gross Order Value'}</span>
              <strong>{stats.grossOrderValue} EGP</strong>
            </div>
            <div className="zayda-card stat-card">
              <span>{isAr ? 'عمولة المنصة' : 'Platform Commission'}</span>
              <strong>{stats.platformCommissionRevenue} EGP</strong>
            </div>
          </div>
        )}

        <div className="dashboard-two-col">
          {/* Merchant Applications */}
          <div className="zayda-card">
            <h2>{isAr ? 'طلبات انضمام التجار' : 'Merchant Applications'}</h2>
            <div className="stack-list">
              {applications.map((s) => (
                <div className="sub-card" key={s._id}>
                  <div className="order-head">
                    <strong>{s.name}</strong>
                    <span className="status-badge">{s.applicationStatus}</span>
                  </div>
                  <p className="zayda-muted">
                    {s.category} · {s.city} · {s.owner?.email}
                  </p>
                  {s.applicationStatus === 'PENDING' && (
                    <div className="inline-actions">
                      <button
                        type="button"
                        className="zayda-btn zayda-btn-primary"
                        onClick={() => handleDecision(s._id, 'APPROVED')}
                      >
                        {isAr ? 'موافقة' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        className="zayda-btn zayda-btn-outline"
                        onClick={() => handleDecision(s._id, 'REJECTED')}
                      >
                        {isAr ? 'رفض' : 'Reject'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Platform Financial Settings */}
          <div className="zayda-card">
            <h2>{isAr ? 'إعدادات العمولة والتوصيل' : 'Commission & Delivery Settings'}</h2>
            <form className="stack-form" onSubmit={handleSaveSettings}>
              <label className="field-block">
                <span>{isAr ? 'نسبة عمولة المنصة (%)' : 'Platform Commission (%)'}</span>
                <input
                  type="number"
                  min="0"
                  max="50"
                  className="form-input"
                  value={settings.commissionPercent}
                  onChange={(e) => setSettings({ ...settings, commissionPercent: e.target.value })}
                />
              </label>
              <label className="field-block">
                <span>{isAr ? 'رسوم التوصيل الافتراضية (ج.م)' : 'Default Delivery Fee (EGP)'}</span>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={settings.defaultDeliveryFee}
                  onChange={(e) => setSettings({ ...settings, defaultDeliveryFee: e.target.value })}
                />
              </label>
              <label className="field-block">
                <span>{isAr ? 'تكلفة المندوب (ج.م)' : 'Courier Cost (EGP)'}</span>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={settings.courierCost}
                  onChange={(e) => setSettings({ ...settings, courierCost: e.target.value })}
                />
              </label>
              <button type="submit" className="zayda-btn zayda-btn-terracotta">
                {isAr ? 'حفظ الإعدادات' : 'Save Settings'}
              </button>
            </form>
          </div>
        </div>

        {/* Orders & Delivery Assignment */}
        <h2 className="section-sub-heading">
          {isAr ? 'الطلبات وتعيين مندوبي التوصيل' : 'Orders & Delivery Assignment'}
        </h2>
        <div className="stack-list">
          {orders.map((order) => (
            <div className="zayda-card order-admin-row" key={order._id}>
              <div>
                <strong>{order.orderNumber}</strong> · {order.store?.name} ·{' '}
                <span className="status-badge">{order.orderStatus}</span>
                <p className="zayda-muted">
                  {order.customer?.name} · {order.deliveryMethod} · {order.totalAmount} EGP
                </p>
              </div>
              {order.deliveryMethod === 'DELIVERY' && (
                <select
                  className="form-input assign-select"
                  value={order.assignedDeliveryPerson?._id || ''}
                  onChange={(e) => handleAssignDelivery(order._id, e.target.value)}
                >
                  <option value="">{isAr ? 'اختر مندوب توصيل...' : 'Assign courier...'}</option>
                  {deliveryUsers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.email})
                    </option>
                  ))}
                </select>
              )}
            </div>
          ))}
        </div>

        {/* User Management */}
        <h2 className="section-sub-heading">{isAr ? 'إدارة المستخدمين' : 'Users'}</h2>
        <div className="stack-list">
          {users.map((u) => (
            <div className="zayda-card order-admin-row" key={u.id}>
              <div>
                <strong>{u.name}</strong> ({u.email}) · <span className="model-badge">{u.role}</span>
              </div>
              <button
                type="button"
                className="zayda-btn zayda-btn-outline"
                onClick={() => handleToggleUserActive(u)}
              >
                {u.isActive ? (isAr ? 'إيقاف الحساب' : 'Suspend') : isAr ? 'تفعيل الحساب' : 'Activate'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
