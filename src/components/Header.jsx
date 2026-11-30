import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationFilter } from '../context/LocationContext';

export default function Header({ t, lang, onToggleLang }) {
  const isAr = lang === 'ar';
  const { isAuthenticated, user } = useAuth();
  const { itemCount } = useCart();
  const {
    city,
    locations,
    locationStatus,
    locationPromptBlocked,
    currentLocation,
    detectLocation,
    selectCity,
    clearPromptBlocked,
  } = useLocationFilter();

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
        clearPromptBlocked();
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        clearPromptBlocked();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen, clearPromptBlocked]);

  const roleLink =
    user?.role === 'admin'
      ? { to: '/admin', label: isAr ? 'لوحة الإدارة' : 'Admin' }
      : user?.role === 'merchant'
      ? { to: '/merchant', label: isAr ? 'لوحة التاجر' : 'Merchant' }
      : user?.role === 'delivery'
      ? { to: '/delivery', label: isAr ? 'التوصيل' : 'Delivery' }
      : !isAuthenticated
      ? { to: '/merchant/apply', label: isAr ? 'انضم كتاجر' : 'Sell on ZAYDA' }
      : null;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-lockup" aria-label={t.brandName}>
          <img src="/assets/zayda-logo.svg" alt={t.tagline} className="brand-logo" />
        </Link>

        <nav className="header-nav" aria-label="Main Navigation">
          <NavLink to="/marketplace" className="nav-link">
            {isAr ? 'السوق' : 'Marketplace'}
          </NavLink>
          <NavLink to="/stores" className="nav-link">
            {isAr ? 'المتاجر' : 'Stores'}
          </NavLink>
          <NavLink to="/cart" className="nav-link">
            {isAr ? 'السلة' : 'Cart'}
            {itemCount > 0 && <span className="nav-badge">{itemCount}</span>}
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className="nav-link">
              {isAr ? 'طلباتي' : 'Orders'}
            </NavLink>
          )}
          {roleLink && (
            <NavLink to={roleLink.to} className="nav-link nav-link-accent">
              {roleLink.label}
            </NavLink>
          )}
        </nav>

        <div className="header-actions">
          <div className="location-dropdown-wrap" ref={dropdownRef}>
            <button
              type="button"
              className="header-location-btn"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={isAr ? 'النطاق الجغرافي والمحافظات' : 'Location and governorates'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="11" r="2.2" stroke="currentColor" strokeWidth="1.8" />
              </svg>
              <span>
                {locationStatus === 'detecting'
                  ? isAr
                    ? 'جاري التحديد...'
                    : 'Locating...'
                  : isAr
                  ? currentLocation.ar
                  : currentLocation.en}
              </span>
              <svg
                className={`header-location-chevron${menuOpen ? ' is-open' : ''}`}
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 9l6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {menuOpen && (
              <div className="header-location-menu" role="menu">
                {locations.map((loc) => {
                  const isSelected = city === loc.value;
                  return (
                    <button
                      key={loc.value || 'all'}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      className={`header-location-option${isSelected ? ' is-active' : ''}`}
                      onClick={() => {
                        selectCity(loc.value);
                        setMenuOpen(false);
                      }}
                    >
                      <span>{isAr ? loc.ar : loc.en}</span>
                      {isSelected && (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M5 12.5l4.5 4.5L19 7.5"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>
                  );
                })}

                <div className="header-location-divider" role="separator" />

                <button
                  type="button"
                  role="menuitem"
                  className="header-location-option header-location-detect"
                  onClick={async () => {
                    const res = await detectLocation({ fromUser: true });
                    if (res.ok) {
                      setMenuOpen(false);
                    }
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" />
                    <path
                      d="M12 2v3M12 19v3M2 12h3M19 12h3"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="12" r="2.2" fill="currentColor" />
                  </svg>
                  <span>{isAr ? 'تحديد موقعي' : 'Detect my location'}</span>
                </button>

                {locationPromptBlocked && (
                  <p className="header-location-inline-note" role="status">
                    {isAr
                      ? 'إذن الموقع مرفوض في إعدادات المتصفح. اسمح به من أيقونة الرابط أعلى المتصفح أو اختر محافظتك.'
                      : 'Location permission is blocked by the browser. Allow it via the address bar icon or pick a city above.'}
                  </p>
                )}
              </div>
            )}
          </div>

          <Link to="/profile" className="nav-account-btn">
            {isAuthenticated ? (
              <>
                {user.avatar && <img src={user.avatar} alt="" className="nav-avatar" />}
                <span>{user.name?.split(' ')[0]}</span>
              </>
            ) : (
              <span>{isAr ? 'تسجيل الدخول' : 'Sign In'}</span>
            )}
          </Link>

          <button
            type="button"
            className="lang-toggle"
            onClick={onToggleLang}
            aria-label={t.switchLangAria}
            data-lang={lang}
          >
            {t.switchLangLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
