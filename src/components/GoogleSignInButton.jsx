import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const SHOW_DEMO_AUTH =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_AUTH === 'true' || !GOOGLE_CLIENT_ID;

const DEMO_ROLE_BUTTONS = {
  customer: {
    ar: 'دخول كعميل',
    en: 'Sign in as Customer',
    className: 'zayda-btn zayda-btn-primary',
  },
  merchant: {
    ar: 'دخول كتاجر',
    en: 'Sign in as Merchant',
    className: 'zayda-btn zayda-btn-terracotta',
  },
  admin: {
    ar: 'دخول كإدارة',
    en: 'Sign in as Admin',
    className: 'zayda-btn zayda-btn-outline',
  },
};

export default function GoogleSignInButton({
  lang = 'ar',
  onSuccess,
  demoRoles = ['customer'],
}) {
  const isAr = lang === 'ar';
  const buttonRef = useRef(null);
  const { loginWithGoogle, loginAsDemoRole } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;

    let cancelled = false;
    const initGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response?.credential) return;
          setBusy(true);
          setError('');
          try {
            const user = await loginWithGoogle(response.credential);
            onSuccess?.(user);
          } catch (err) {
            setError(err.message || 'Google sign-in failed');
          } finally {
            setBusy(false);
          }
        },
      });

      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        locale: isAr ? 'ar' : 'en',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const timer = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(timer);
          initGoogle();
        }
      }, 250);
      return () => {
        cancelled = true;
        clearInterval(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [isAr, loginWithGoogle, onSuccess]);

  const handleDemo = async (role) => {
    setBusy(true);
    setError('');
    try {
      const user = await loginAsDemoRole(role);
      onSuccess?.(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="google-auth-wrap">
      {GOOGLE_CLIENT_ID && <div ref={buttonRef} />}

      {!GOOGLE_CLIENT_ID && !SHOW_DEMO_AUTH && (
        <p className="zayda-muted">
          {isAr
            ? 'تسجيل الدخول غير مفعّل بعد في هذه البيئة.'
            : 'Sign-in is not configured in this environment yet.'}
        </p>
      )}

      {SHOW_DEMO_AUTH && (
        <div
          className={`demo-role-grid${
            demoRoles.filter((r) => DEMO_ROLE_BUTTONS[r]).length <= 1 ? ' is-single' : ''
          }`}
        >
          {demoRoles
            .filter((role) => DEMO_ROLE_BUTTONS[role])
            .map((role) => {
              const cfg = DEMO_ROLE_BUTTONS[role];
              return (
                <button
                  key={role}
                  type="button"
                  className={`${cfg.className} full-width`}
                  disabled={busy}
                  onClick={() => handleDemo(role)}
                >
                  {isAr ? cfg.ar : cfg.en}
                </button>
              );
            })}
        </div>
      )}

      {busy && (
        <p className="zayda-muted">
          {isAr ? 'جاري تسجيل الدخول...' : 'Signing in...'}
        </p>
      )}
      {error && <p className="zayda-error">{error}</p>}
    </div>
  );
}
