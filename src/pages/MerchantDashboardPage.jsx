import { useEffect, useState } from 'react';
import { merchantService } from '../services/merchant.service';

const PRODUCT_CATEGORIES = [
  'meals',
  'bakery',
  'pastries',
  'groceries',
  'dairy',
  'produce',
  'beverages',
  'snacks',
  'personal_care',
  'beauty',
  'skincare',
  'haircare',
  'pet_care',
  'flowers_plants',
  'nutrition_supplements',
  'other',
];

export default function MerchantDashboardPage({ lang }) {
  const isAr = lang === 'ar';
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [uploading, setUploading] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: 'bakery',
    productType: 'END_OF_DAY_SURPLUS',
    originalPrice: '',
    discountedPrice: '',
    quantityAvailable: '5',
    expiryDate: '',
    storageInstructions: '',
    allergensText: '',
    imageUrl: '',
  });

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, prodRes, ordRes] = await Promise.all([
        merchantService.getDashboard(),
        merchantService.listProducts(),
        merchantService.listOrders(),
      ]);
      setDashboard(dashRes.data);
      setProducts(prodRes.data.items || []);
      setOrders(ordRes.data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await merchantService.uploadImage(file, 'product');
      setNewProduct((prev) => ({ ...prev, imageUrl: res.data.url }));
      setToast(isAr ? 'تم رفع الصورة عبر Cloudinary بنجاح.' : 'Image uploaded via Cloudinary.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name: newProduct.name,
        description: newProduct.description,
        category: newProduct.category,
        productType: newProduct.productType,
        originalPrice: Number(newProduct.originalPrice),
        discountedPrice: Number(newProduct.discountedPrice),
        quantityAvailable: Number(newProduct.quantityAvailable),
        expiryDate: newProduct.expiryDate ? new Date(newProduct.expiryDate).toISOString() : null,
        storageInstructions: newProduct.storageInstructions,
        allergens: newProduct.allergensText
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        images: newProduct.imageUrl ? [newProduct.imageUrl] : [],
      };
      await merchantService.createProduct(payload);
      setToast(isAr ? 'تم نشر المنتج' : 'Product published');
      setNewProduct({
        name: '',
        description: '',
        category: 'bakery',
        productType: 'END_OF_DAY_SURPLUS',
        originalPrice: '',
        discountedPrice: '',
        quantityAvailable: '5',
        expiryDate: '',
        storageInstructions: '',
        allergensText: '',
        imageUrl: '',
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await merchantService.deleteProduct(id);
      setToast(isAr ? 'تم إزالة المنتج.' : 'Product removed.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await merchantService.updateOrderStatus(orderId, status);
      setToast(isAr ? `تم تحديث حالة الطلب إلى ${status}` : `Order updated to ${status}`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="app-page">
        <div className="app-container">
          <p className="zayda-muted">{isAr ? 'جاري تحميل لوحة التاجر...' : 'Loading merchant dashboard...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <div className="app-container">
        <h1>
          {isAr ? 'لوحة التاجر' : 'Merchant Dashboard'} · {dashboard?.store?.name}
        </h1>
        {toast && <div className="zayda-toast">{toast}</div>}
        {error && <div className="zayda-error-box">{error}</div>}

        {dashboard?.stats && (
          <div className="stats-grid">
            <div className="zayda-card stat-card">
              <span>{isAr ? 'المنتجات المتاحة' : 'Available Products'}</span>
              <strong>{dashboard.stats.availableProducts}</strong>
            </div>
            <div className="zayda-card stat-card">
              <span>{isAr ? 'الطلبات النشطة' : 'Active Orders'}</span>
              <strong>{dashboard.stats.activeOrders}</strong>
            </div>
            <div className="zayda-card stat-card">
              <span>{isAr ? 'إجمالي المبيعات' : 'Gross Sales'}</span>
              <strong>{dashboard.stats.grossSales} EGP</strong>
            </div>
            <div className="zayda-card stat-card">
              <span>{isAr ? 'صافي أرباح التاجر' : 'Net Earnings'}</span>
              <strong>{dashboard.stats.netEarnings} EGP</strong>
            </div>
          </div>
        )}

        <div className="dashboard-two-col">
          {/* Add Product Form */}
          <div className="zayda-card">
            <h2>{isAr ? 'إضافة عرض جديد' : 'Publish New Offer'}</h2>
            <form className="stack-form" onSubmit={handleCreateProduct}>
              <input
                type="text"
                required
                className="form-input"
                placeholder={isAr ? 'اسم المنتج' : 'Product Name'}
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              />
              <input
                type="text"
                className="form-input"
                placeholder={isAr ? 'وصف مختصر' : 'Short Description'}
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              />
              <div className="two-inputs">
                <select
                  className="form-input"
                  value={newProduct.productType}
                  onChange={(e) => setNewProduct({ ...newProduct, productType: e.target.value })}
                >
                  <option value="END_OF_DAY_SURPLUS">END_OF_DAY_SURPLUS</option>
                  <option value="NEAR_EXPIRY">NEAR_EXPIRY</option>
                </select>
                <select
                  className="form-input"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="two-inputs">
                <input
                  type="number"
                  required
                  min="1"
                  className="form-input"
                  placeholder={isAr ? 'السعر الأصلي (ج.م)' : 'Original Price (EGP)'}
                  value={newProduct.originalPrice}
                  onChange={(e) => setNewProduct({ ...newProduct, originalPrice: e.target.value })}
                />
                <input
                  type="number"
                  required
                  min="1"
                  className="form-input"
                  placeholder={isAr ? 'السعر بعد الخصم (ج.م)' : 'Discounted Price (EGP)'}
                  value={newProduct.discountedPrice}
                  onChange={(e) => setNewProduct({ ...newProduct, discountedPrice: e.target.value })}
                />
              </div>
              <div className="two-inputs">
                <input
                  type="number"
                  required
                  min="1"
                  className="form-input"
                  placeholder={isAr ? 'الكمية المتاحة' : 'Quantity Available'}
                  value={newProduct.quantityAvailable}
                  onChange={(e) => setNewProduct({ ...newProduct, quantityAvailable: e.target.value })}
                />
                <input
                  type="date"
                  required={newProduct.productType === 'NEAR_EXPIRY'}
                  className="form-input"
                  value={newProduct.expiryDate}
                  onChange={(e) => setNewProduct({ ...newProduct, expiryDate: e.target.value })}
                />
              </div>
              <input
                type="text"
                className="form-input"
                placeholder={isAr ? 'تعليمات الحفظ والتخزين' : 'Storage instructions'}
                value={newProduct.storageInstructions}
                onChange={(e) => setNewProduct({ ...newProduct, storageInstructions: e.target.value })}
              />
              <input
                type="text"
                className="form-input"
                placeholder={isAr ? 'مسببات الحساسية (مفصولة بفاصلة مثل: gluten, dairy)' : 'Allergens (comma-separated: gluten, nuts)'}
                value={newProduct.allergensText}
                onChange={(e) => setNewProduct({ ...newProduct, allergensText: e.target.value })}
              />
              <label className="field-block">
                <span>{isAr ? 'صورة المنتج (Cloudinary)' : 'Product Image (Cloudinary)'}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFile} />
              </label>
              {uploading && <p className="zayda-muted">Uploading...</p>}
              {newProduct.imageUrl && (
                <img src={newProduct.imageUrl} alt="Uploaded preview" className="upload-preview" />
              )}
              <button type="submit" className="zayda-btn zayda-btn-terracotta">
                {isAr ? 'نشر العرض' : 'Publish Offer'}
              </button>
            </form>
          </div>

          {/* Incoming Orders */}
          <div className="zayda-card">
            <h2>{isAr ? 'الطلبات الواردة' : 'Incoming Orders'}</h2>
            {orders.length === 0 ? (
              <p className="zayda-muted">{isAr ? 'لا توجد طلبات واردة بعد.' : 'No orders yet.'}</p>
            ) : (
              <div className="stack-list">
                {orders.map((order) => (
                  <div className="sub-card" key={order._id}>
                    <div className="order-head">
                      <strong>{order.orderNumber}</strong>
                      <span className="status-badge">{order.orderStatus}</span>
                    </div>
                    <p className="zayda-muted">
                      {order.customer?.name} · {order.deliveryMethod} · {order.totalAmount} EGP
                    </p>
                    <div className="inline-actions">
                      {order.orderStatus === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            className="zayda-btn zayda-btn-primary"
                            onClick={() => handleOrderStatus(order._id, 'ACCEPTED')}
                          >
                            {isAr ? 'قبول' : 'Accept'}
                          </button>
                          <button
                            type="button"
                            className="zayda-btn zayda-btn-outline"
                            onClick={() => handleOrderStatus(order._id, 'REJECTED')}
                          >
                            {isAr ? 'رفض' : 'Reject'}
                          </button>
                        </>
                      )}
                      {order.orderStatus === 'ACCEPTED' && (
                        <button
                          type="button"
                          className="zayda-btn zayda-btn-primary"
                          onClick={() => handleOrderStatus(order._id, 'PREPARING')}
                        >
                          {isAr ? 'بدء التجهيز' : 'Start Preparing'}
                        </button>
                      )}
                      {order.orderStatus === 'PREPARING' && (
                        <button
                          type="button"
                          className="zayda-btn zayda-btn-primary"
                          onClick={() => handleOrderStatus(order._id, 'READY_FOR_PICKUP')}
                        >
                          {isAr ? 'جاهز للاستلام' : 'Ready for Pickup'}
                        </button>
                      )}
                      {order.orderStatus === 'READY_FOR_PICKUP' &&
                        order.deliveryMethod === 'PICKUP' && (
                          <button
                            type="button"
                            className="zayda-btn zayda-btn-terracotta"
                            onClick={() => handleOrderStatus(order._id, 'DELIVERED')}
                          >
                            {isAr ? 'تم التسليم للعميل' : 'Mark Picked Up'}
                          </button>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Own Products Table */}
        <h2 className="section-sub-heading">{isAr ? 'منتجات متجري' : 'My Store Products'}</h2>
        <div className="product-grid">
          {products.map((p) => (
            <div className="zayda-card product-card" key={p._id}>
              <div className="product-card-body">
                <strong>{p.name}</strong>
                <p className="price-now">
                  {p.discountedPrice} EGP <span className="price-was">{p.originalPrice} EGP</span>
                </p>
                <p className="stock-meta">
                  {isAr ? `المتاح: ${p.quantityAvailable} | المباع: ${p.quantitySold}` : `Stock: ${p.quantityAvailable} | Sold: ${p.quantitySold}`}
                </p>
                <button
                  type="button"
                  className="zayda-btn zayda-btn-outline"
                  onClick={() => handleDeleteProduct(p._id)}
                >
                  {isAr ? 'حذف' : 'Remove'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
