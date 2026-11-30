import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function ProfilePage({ lang }) {
  const isAr = lang === 'ar';
  const { user, store, isAuthenticated, logout, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [status, setStatus] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await authService.updateMe({ name, phone });
      await refreshUser();
      setStatus(isAr ? 'تم تحديث الملف الشخصي.' : 'Profile updated.');
    } catch (err) {
      setStatus(err.message);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="app-page">
        <div className="app-container">
          <div className="zayda-card auth-gate-card">
            <h1>{isAr ? 'تسجيل الدخول إلى ZAYDA' : 'Sign in to ZAYDA'}</h1>
            <p className="zayda-muted">
              {isAr
                ? 'اختر نوع الحساب أو سجّل الدخول للوصول إلى العروض والطلبات ولوحات التحكم.'
                : 'Choose an account or sign in to access offers, orders, and dashboards.'}
            </p>
            <GoogleSignInButton lang={lang} demoRoles={['customer']} />
            <div className="inline-actions">
              <Link to="/merchant/apply" className="zayda-btn zayda-btn-outline full-width">
                {isAr ? 'انضم كتاجر في ZAYDA' : 'Join ZAYDA as a Merchant'}
              </Link>
              <Link to="/courier" className="zayda-btn zayda-btn-outline full-width">
                {isAr ? 'مندوب توصيل؟ افتح بوابة المندوبين' : 'Delivery Courier? Open Courier Portal'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <div className="app-container">
        <div className="zayda-card profile-card">
          <div className="profile-top">
            {user.avatar && <img src={user.avatar} alt="" className="profile-avatar" />}
            <div>
              <h1>{user.name}</h1>
              <p className="zayda-muted">{user.email}</p>
              <span className="model-badge">{user.role}</span>
            </div>
          </div>

          <form className="stack-form" onSubmit={handleSave}>
            <label className="field-block">
              <span>{isAr ? 'الاسم' : 'Name'}</span>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field-block">
              <span>{isAr ? 'رقم الهاتف' : 'Phone'}</span>
              <input
                type="tel"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <div className="inline-actions">
              <button type="submit" className="zayda-btn zayda-btn-primary">
                {isAr ? 'حفظ التغييرات' : 'Save Changes'}
              </button>
              <button type="button" className="zayda-btn zayda-btn-outline" onClick={logout}>
                {isAr ? 'تسجيل الخروج' : 'Sign Out'}
              </button>
            </div>
            {status && <p className="zayda-toast">{status}</p>}
          </form>

          {store && (
            <div className="zayda-notice">
              {isAr ? 'حالة متجرك:' : 'Your store status:'}{' '}
              <strong>
                {store.name} ({store.applicationStatus})
              </strong>
            </div>
          )}

          <div className="inline-actions">
            <Link to="/orders" className="zayda-btn zayda-btn-outline">
              {isAr ? 'طلباتي' : 'My Orders'}
            </Link>
            {user.role === 'merchant' && (
              <Link to="/merchant" className="zayda-btn zayda-btn-terracotta">
                {isAr ? 'لوحة التاجر' : 'Merchant Dashboard'}
              </Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" className="zayda-btn zayda-btn-terracotta">
                {isAr ? 'لوحة الإدارة' : 'Admin Dashboard'}
              </Link>
            )}
            {user.role === 'delivery' && (
              <Link to="/delivery" className="zayda-btn zayda-btn-terracotta">
                {isAr ? 'لوحة التوصيل' : 'Delivery Dashboard'}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
