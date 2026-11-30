import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { merchantService } from '../services/merchant.service';
import { STORE_CATEGORY_LABELS } from '../i18n/translations';
import GoogleSignInButton from '../components/GoogleSignInButton';

const HAS_GOOGLE_AUTH = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

export default function MerchantApplyPage({ lang }) {
  const isAr = lang === 'ar';
  const { isAuthenticated, user, loginAsDemoRole, refreshUser } = useAuth();
  const [existingStore, setExistingStore] = useState(null);
  const [showAuthStep, setShowAuthStep] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'bakery',
    address: '',
    city: 'القاهرة',
    phone: '',
    openingHours: '09:00 ص - 11:00 م',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setExistingStore(null);
      return;
    }
    merchantService
      .getProfile()
      .then((res) => setExistingStore(res.data.store || null))
      .catch(() => {});
  }, [isAuthenticated]);

  const submitApplication = async () => {
    const res = await merchantService.apply(form);
    setExistingStore(res.data.store);
    await refreshUser();
    setMessage(
      isAr
        ? 'تم إرسال طلب الانضمام كتاجر بنجاح، وهو الآن قيد مراجعة الإدارة.'
        : 'Merchant application submitted and pending admin approval.'
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      if (!isAuthenticated) {
        if (HAS_GOOGLE_AUTH) {
          setShowAuthStep(true);
          setError(
            isAr
              ? 'يرجى تأكيد حسابك أولاً أدناه لإرسال طلب الانضمام (تم حفظ بياناتك في النموذج).'
              : 'Please sign in below first to submit your application (your form details are preserved).'
          );
          return;
        }
        await loginAsDemoRole('customer');
      }
      await submitApplication();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const benefits = isAr
    ? [
        {
          badge: '01',
          title: 'بيع الفائض اليومي',
          desc: 'بع المخبوزات أو المنتجات الفائضة أو القريبة من الصلاحية بدلاً من خسارتها.',
        },
        {
          badge: '02',
          title: 'وصول لعملاء منطقتك',
          desc: 'اعرض منتجات متجرك للعملاء القريبين الباحثين عن عروض يومية.',
        },
        {
          badge: '03',
          title: 'إدارة الطلبات من مكان واحد',
          desc: 'تحديث الأسعار والكميات والخصومات ومتابعة الطلبات بسهولة.',
        },
      ]
    : [
        {
          badge: '01',
          title: 'Sell daily surplus',
          desc: 'List surplus or near-expiry stock instead of letting it go unsold.',
        },
        {
          badge: '02',
          title: 'Reach nearby buyers',
          desc: 'Show daily discounts to shoppers in your governorate.',
        },
        {
          badge: '03',
          title: 'Manage orders in one place',
          desc: 'Update stock quantities, discounts, pickup windows, and incoming orders.',
        },
      ];

  return (
    <div className="app-page">
      <div className="app-container" style={{ maxWidth: 920 }}>
        <div className="page-hero-strip">
          <div>
            <h1>{isAr ? 'انضم كتاجر في ZAYDA' : 'Join ZAYDA as a Merchant'}</h1>
            <p className="zayda-muted">
              {isAr
                ? 'صفحة مستقلة لتسجيل متجرك (مخبز، مطعم، عناية بالبشرة، تجميل، زهور، أو سوبر ماركت) وبدء بيع الفائض.'
                : 'Register your store across food, beauty, skincare, flowers, or groceries and start turning surplus into sales.'}
            </p>
          </div>
          <Link to="/stores" className="zayda-btn zayda-btn-outline">
            {isAr ? 'تصفح المتاجر' : 'Browse Stores'}
          </Link>
        </div>

        <div className="merchant-benefits-grid">
          {benefits.map((b) => (
            <article className="zayda-card merchant-benefit-card" key={b.badge}>
              <span className="model-badge">{b.badge}</span>
              <h3>{b.title}</h3>
              <p className="zayda-muted">{b.desc}</p>
            </article>
          ))}
        </div>

        <div className="zayda-card">
          <h2>{isAr ? 'نموذج تقديم طلب متجر جديد' : 'New Merchant Application'}</h2>
          <p className="zayda-muted">
            {isAuthenticated
              ? isAr
                ? `متصل بالحساب: ${user.email}`
                : `Signed in as: ${user.email}`
              : isAr
              ? 'املأ بيانات متجرك مباشرة أدناه، وسيتم تفعيل صلاحيات التاجر فور مراجعة الإدارة.'
              : 'Fill out your store details below; merchant dashboard access activates upon admin review.'}
          </p>

          {existingStore && (
            <div className="zayda-notice">
              <strong>{existingStore.name}</strong> · {isAr ? 'حالة الطلب:' : 'Application Status:'}{' '}
              <span className="status-badge">{existingStore.applicationStatus}</span>
              {existingStore.rejectionReason && <p>{existingStore.rejectionReason}</p>}
              {existingStore.applicationStatus === 'APPROVED' && (
                <div style={{ marginTop: 10 }}>
                  <Link to="/merchant" className="zayda-btn zayda-btn-primary">
                    {isAr ? 'الانتقال إلى لوحة التاجر' : 'Open Merchant Dashboard'}
                  </Link>
                </div>
              )}
            </div>
          )}

          {(!existingStore || existingStore.applicationStatus === 'REJECTED') && (
            <form className="stack-form" onSubmit={handleSubmit}>
              <label className="field-block">
                <span>{isAr ? 'اسم المتجر' : 'Store Name'}</span>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder={isAr ? 'مثال: مخبز النيل أو متجر بيوتي كير' : 'e.g. Nile Bakery or Glow Care'}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>

              <label className="field-block">
                <span>{isAr ? 'نوع النشاط' : 'Store Category'}</span>
                <select
                  className="form-input"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {Object.entries(STORE_CATEGORY_LABELS).map(([key, labels]) => (
                    <option key={key} value={key}>
                      {isAr ? labels.ar : labels.en}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-block">
                <span>{isAr ? 'وصف المتجر والمنتجات' : 'Store Description'}</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder={
                    isAr
                      ? 'نبذة قصيرة عن منتجاتك وعروض الفائض اليومية'
                      : 'Short overview of your products and daily surplus offers'
                  }
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <div className="two-inputs">
                <label className="field-block">
                  <span>{isAr ? 'المدينة' : 'City'}</span>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </label>

                <label className="field-block">
                  <span>{isAr ? 'رقم الهاتف' : 'Phone Number'}</span>
                  <input
                    type="tel"
                    required
                    className="form-input"
                    placeholder="010xxxxxxxx"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
              </div>

              <label className="field-block">
                <span>{isAr ? 'العنوان بالتفصيل' : 'Full Address'}</span>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder={isAr ? 'الشارع، الحي، المعلم القريب' : 'Street, district, landmark'}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </label>

              <label className="field-block">
                <span>{isAr ? 'مواعيد العمل' : 'Opening Hours'}</span>
                <input
                  type="text"
                  className="form-input"
                  value={form.openingHours}
                  onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                />
              </label>

              {error && <div className="zayda-error-box">{error}</div>}
              {message && <div className="zayda-toast">{message}</div>}

              {showAuthStep && !isAuthenticated && (
                <div className="zayda-notice">
                  <GoogleSignInButton
                    lang={lang}
                    onSuccess={() => {
                      setShowAuthStep(false);
                      setError('');
                    }}
                  />
                </div>
              )}

              <button type="submit" className="zayda-btn zayda-btn-terracotta" disabled={submitting}>
                {submitting
                  ? isAr
                    ? 'جاري الإرسال...'
                    : 'Submitting...'
                  : isAr
                  ? 'إرسال طلب الانضمام كتاجر'
                  : 'Submit Merchant Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
