import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { translations } from './i18n/translations';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LocationProvider } from './context/LocationContext';
import Header from './components/Header';
import Footer from './components/Footer';
import InfoModal from './components/InfoModal';
import ProtectedRoute from './components/ProtectedRoute';
import AiAssistantWidget from './components/AiAssistantWidget';
import LandingPage from './pages/LandingPage';
import MarketplacePage from './pages/MarketplacePage';
import ProductDetailPage from './pages/ProductDetailPage';
import StoresPage from './pages/StoresPage';
import StoreDetailPage from './pages/StoreDetailPage';
import CartCheckoutPage from './pages/CartCheckoutPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import MerchantApplyPage from './pages/MerchantApplyPage';
import MerchantDashboardPage from './pages/MerchantDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import CourierPortalPage from './pages/CourierPortalPage';

const STORAGE_KEY = 'zayda_lang';

function AppRoutes({ t, lang, onToggleLang, modalKey, setModalKey }) {
  const { pathname } = useLocation();
  const isCourierApp = pathname.startsWith('/courier') || pathname.startsWith('/delivery');

  if (isCourierApp) {
    return (
      <Routes>
        <Route
          path="/courier"
          element={<CourierPortalPage lang={lang} onToggleLang={onToggleLang} />}
        />
        <Route path="/delivery" element={<Navigate to="/courier" replace />} />
        <Route path="*" element={<Navigate to="/courier" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <Header t={t} lang={lang} onToggleLang={onToggleLang} />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage t={t} lang={lang} />} />
          <Route path="/marketplace" element={<MarketplacePage lang={lang} />} />
          <Route path="/products/:id" element={<ProductDetailPage lang={lang} />} />
          <Route path="/stores" element={<StoresPage lang={lang} />} />
          <Route path="/stores/:id" element={<StoreDetailPage lang={lang} />} />
          <Route path="/cart" element={<CartCheckoutPage lang={lang} />} />
          <Route path="/profile" element={<ProfilePage lang={lang} />} />
          <Route
            path="/orders"
            element={
              <ProtectedRoute lang={lang}>
                <OrdersPage lang={lang} />
              </ProtectedRoute>
            }
          />
          <Route path="/merchant/apply" element={<MerchantApplyPage lang={lang} />} />
          <Route
            path="/merchant"
            element={
              <ProtectedRoute roles={['merchant']} lang={lang}>
                <MerchantDashboardPage lang={lang} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']} lang={lang}>
                <AdminDashboardPage lang={lang} />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer t={t} onOpenModal={setModalKey} />
      <InfoModal modalKey={modalKey} t={t} onClose={() => setModalKey(null)} />
      <AiAssistantWidget lang={lang} />
    </>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' || saved === 'ar' ? saved : 'ar';
  });
  const [modalKey, setModalKey] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const t = translations[lang];
  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  return (
    <BrowserRouter>
      <AuthProvider>
        <LocationProvider>
          <CartProvider>
            <AppRoutes
              t={t}
              lang={lang}
              onToggleLang={toggleLang}
              modalKey={modalKey}
              setModalKey={setModalKey}
            />
          </CartProvider>
        </LocationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
