import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productService } from '../services/product.service';
import { useCart } from '../context/CartContext';
import { useLocationFilter } from '../context/LocationContext';
import ProductCard from '../components/ProductCard';
import LocationStatusBanner from '../components/LocationStatusBanner';

const MARKET_TABS = [
  { value: '', ar: 'الكل', en: 'All' },
  { value: 'meals', ar: 'أكل ومطاعم', en: 'Egyptian Food' },
  { value: 'bakery,pastries', ar: 'مخبوزات وحلويات', en: 'Bakery & Sweets' },
  { value: 'skincare,beauty', ar: 'بشرة وتجميل', en: 'Skincare & Beauty' },
  { value: 'haircare,personal_care', ar: 'شعر وعناية', en: 'Hair & Care' },
  { value: 'flowers_plants', ar: 'زهور', en: 'Flowers' },
  { value: 'produce,beverages', ar: 'ماركت', en: 'Market' },
];

export default function MarketplacePage({ lang }) {
  const isAr = lang === 'ar';
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';
  const { addItem } = useCart();
  const { city, currentLocation, showAllEgypt } = useLocationFilter();

  const [filters, setFilters] = useState({
    q: '',
    productType: '',
    category: initialCategory,
    sort: 'newest',
    page: 1,
  });
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [conflictItem, setConflictItem] = useState(null);

  useEffect(() => {
    const urlCat = searchParams.get('category') || '';
    if (urlCat !== filters.category) {
      setFilters((f) => ({ ...f, category: urlCat, page: 1 }));
    }
  }, [searchParams]);

  useEffect(() => {
    setFilters((f) => (f.page === 1 ? f : { ...f, page: 1 }));
  }, [city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    productService
      .list({ ...filters, city, limit: 12 })
      .then((res) => {
        if (!active) return;
        setProducts(res.data.items || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, city]);

  const handleAdd = (product, replaceStore = false) => {
    const res = addItem(product, 1, { replaceStore });
    if (res.conflict) {
      setConflictItem({ product, currentStoreName: res.currentStoreName });
      return;
    }
    setConflictItem(null);
    setToast(isAr ? `تمت إضافة "${product.name}" إلى السلة` : `Added "${product.name}" to cart`);
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="app-page">
      <div className="app-container">
        <div className="page-hero-strip">
          <div>
            <h1>
              {isAr ? `سوق ZAYDA (${currentLocation.ar})` : `ZAYDA Marketplace (${currentLocation.en})`}
            </h1>
            <p className="zayda-muted">
              {isAr
                ? 'أكلات مصرية طازجة، مخبوزات، عناية بالبشرة وتجميل، زهور، وماركت بأسعار مخفضة'
                : 'Egyptian food, bakery, skincare, beauty, flowers, and groceries at smart discounts'}
            </p>
          </div>
          <Link to="/cart" className="zayda-btn zayda-btn-terracotta">
            {isAr ? 'عرض السلة' : 'View Cart'}
          </Link>
        </div>

        <LocationStatusBanner lang={lang} />

        {/* Clean Category Tabs Bar */}
        <div className="category-tabs-bar" role="tablist" aria-label={isAr ? 'فئات السوق' : 'Categories'}>
          {MARKET_TABS.map((tab) => {
            const isActive = filters.category === tab.value;
            return (
              <button
                key={tab.value || 'all'}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`category-tab-btn${isActive ? ' is-active' : ''}`}
                onClick={() => setFilters((f) => ({ ...f, category: tab.value, page: 1 }))}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            );
          })}
        </div>

        {/* Clean Single Search + Sort Toolbar */}
        <div className="market-toolbar">
          <input
            type="search"
            className="form-input market-search-input"
            placeholder={isAr ? 'ابحث عن كشري، حواوشي، فطير، سيروم، ورد...' : 'Search koshary, hawawshi, serum, flowers...'}
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value, page: 1 }))}
          />

          <select
            className="form-input market-select"
            aria-label={isAr ? 'نوع العرض' : 'Offer type'}
            value={filters.productType}
            onChange={(e) => setFilters((f) => ({ ...f, productType: e.target.value, page: 1 }))}
          >
            <option value="">{isAr ? 'كل العروض' : 'All Offers'}</option>
            <option value="END_OF_DAY_SURPLUS">{isAr ? 'فائض مخزون' : 'Surplus'}</option>
            <option value="NEAR_EXPIRY">{isAr ? 'قريبة الصلاحية' : 'Near-Expiry'}</option>
          </select>

          <select
            className="form-input market-select"
            aria-label={isAr ? 'الترتيب' : 'Sort'}
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}
          >
            <option value="newest">{isAr ? 'الأحدث' : 'Newest'}</option>
            <option value="discount_desc">{isAr ? 'أعلى خصم' : 'Highest Discount'}</option>
            <option value="price_asc">{isAr ? 'الأقل سعراً' : 'Price: Low to High'}</option>
            <option value="expiry_asc">{isAr ? 'الأقرب صلاحية' : 'Soonest Expiry'}</option>
          </select>
        </div>

        {toast && <div className="zayda-toast">{toast}</div>}

        {conflictItem && (
          <div className="zayda-notice conflict-banner">
            <p>
              {isAr
                ? `سلتك تحتوي على منتجات من "${conflictItem.currentStoreName}". الطلب الواحد يدعم متجراً واحداً فقط. هل تريد استبدال السلة؟`
                : `Your cart has items from "${conflictItem.currentStoreName}". Single-merchant rule applies per order. Replace cart?`}
            </p>
            <div className="inline-actions">
              <button
                type="button"
                className="zayda-btn zayda-btn-terracotta"
                onClick={() => handleAdd(conflictItem.product, true)}
              >
                {isAr ? 'نعم، استبدال السلة' : 'Replace Cart'}
              </button>
              <button
                type="button"
                className="zayda-btn zayda-btn-outline"
                onClick={() => setConflictItem(null)}
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

        {loading && (
          <p className="zayda-muted">{isAr ? 'جاري تحميل العروض...' : 'Loading live offers...'}</p>
        )}
        {error && <div className="zayda-error-box">{error}</div>}

        {!loading && !error && products.length === 0 && (
          <div className="zayda-card empty-state">
            <h3>{isAr ? 'لا توجد عروض مطابقة في هذا النطاق' : 'No matching offers in this area'}</h3>
            <div className="inline-actions">
              <button
                type="button"
                className="zayda-btn zayda-btn-outline"
                onClick={() => {
                  showAllEgypt();
                  setFilters({ q: '', productType: '', category: '', sort: 'newest', page: 1 });
                }}
              >
                {isAr ? 'عرض كل عروض مصر' : 'Show All Egypt Offers'}
              </button>
            </div>
          </div>
        )}

        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} lang={lang} onAdd={handleAdd} />
          ))}
        </div>

        {pagination.pages > 1 && (
          <div className="pagination-row">
            <button
              type="button"
              className="zayda-btn zayda-btn-outline"
              disabled={pagination.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
            >
              {isAr ? 'السابق' : 'Previous'}
            </button>
            <span>
              {pagination.page} / {pagination.pages}
            </span>
            <button
              type="button"
              className="zayda-btn zayda-btn-outline"
              disabled={pagination.page >= pagination.pages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            >
              {isAr ? 'التالي' : 'Next'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
