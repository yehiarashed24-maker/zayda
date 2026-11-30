import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from './GoogleSignInButton';

export default function ProtectedRoute({ roles, lang, children }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="app-page">
        <div className="app-container">
          <p className="zayda-muted">{lang === 'ar' ? 'جاري تحميل الجلسة...' : 'Loading session...'}</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="app-page">
        <div className="app-container">
          <div className="zayda-card auth-gate-card">
            <h2>{lang === 'ar' ? 'تسجيل الدخول مطلوب' : 'Sign in required'}</h2>
            <p className="zayda-muted">
              {lang === 'ar'
                ? 'سجّل الدخول للوصول إلى هذه الصفحة وإدارة طلباتك.'
                : 'Sign in to your account to access this page.'}
            </p>
            <GoogleSignInButton lang={lang} demoRoles={roles?.length ? roles : ['customer']} />
          </div>
        </div>
      </div>
    );
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return (
      <div className="app-page">
        <div className="app-container">
          <div className="zayda-card auth-gate-card">
            <h2>{lang === 'ar' ? 'غير مصرح بالدخول' : 'Access restricted'}</h2>
            <p className="zayda-muted">
              {lang === 'ar'
                ? `صلاحيتك الحالية (${user.role}) لا تسمح بالوصول إلى هذه اللوحة.`
                : `Your current role (${user.role}) does not have access to this dashboard.`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
