import { createInitialDemoState } from './demoData';
import { getStoredToken, setStoredToken } from './api';

const DEMO_STORAGE_KEY = 'zayda_mvp_demo_state_v2';

const ROLE_USERS = {
  customer: 'demo-user-customer',
  merchant: 'demo-user-merchant-1',
  delivery: 'demo-user-delivery',
  admin: 'demo-user-admin',
};

const CITY_MATCHERS = [
  { test: /^(cairo|القاهرة|القاهره)$/i, regex: /(القاهرة|القاهره|Cairo)/i },
  {
    test: /^(giza|الجيزة|الجيزه|الشيخ زايد|sheikh zayed|6 october|اكتوبر)$/i,
    regex: /(الجيزة|الجيزه|Giza|الشيخ زايد|Sheikh Zayed|أكتوبر)/i,
  },
  {
    test: /^(alexandria|alex|الإسكندرية|الاسكندرية|اسكندرية|اسكندريه)$/i,
    regex: /(الإسكندرية|الاسكندرية|اسكندرية|اسكندريه|Alexandria)/i,
  },
  {
    test: /^(mansoura|المنصورة|المنصوره|منصورة|منصوره)$/i,
    regex: /(المنصورة|المنصوره|منصورة|منصوره|Mansoura)/i,
  },
];

function loadState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to clean seed below
  }
  const initial = createInitialDemoState();
  saveState(initial);
  return initial;
}

function saveState(state) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota failures
  }
}

function matchCity(storeCity = '', filterCity = '') {
  const cleaned = String(filterCity || '').trim();
  if (!cleaned || /^(egypt|all|مصر|مصر كلها|كل مصر)$/i.test(cleaned)) return true;
  const pattern = CITY_MATCHERS.find((m) => m.test.test(cleaned));
  if (pattern) return pattern.regex.test(storeCity);
  return storeCity.toLowerCase().includes(cleaned.toLowerCase());
}

function hydrateProduct(state, product) {
  const store = state.stores.find((s) => s._id === product.storeId) || null;
  return { ...product, id: product._id, store };
}

function hydrateOrder(state, order) {
  const store = state.stores.find((s) => s._id === order.storeId) || null;
  const customer = state.users.find((u) => u.id === order.customerId) || null;
  const assignedDeliveryPerson =
    state.users.find((u) => u.id === order.assignedDeliveryPerson) || null;
  return {
    ...order,
    store,
    customer: customer
      ? { _id: customer.id, name: customer.name, email: customer.email, phone: customer.phone }
      : null,
    assignedDeliveryPerson: assignedDeliveryPerson
      ? { _id: assignedDeliveryPerson.id, name: assignedDeliveryPerson.name, phone: assignedDeliveryPerson.phone }
      : null,
  };
}

function getDemoSessionUser(state, authScope = 'user') {
  const token = getStoredToken(authScope);
  if (!token.startsWith('demo-token:')) return null;
  const role = token.slice('demo-token:'.length);
  const targetId = ROLE_USERS[role];
  return state.users.find((u) => u.id === targetId || u.role === role) || null;
}

function ok(data, message = 'OK') {
  return { success: true, message, data };
}

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

function runAiChat(state, message = '', user = null) {
  const isAr = /[\u0600-\u06FF]/.test(message);
  const lower = message.toLowerCase();

  if (/(فين|حالة|تتبع).*(أوردر|اوردر|طلب)|(أوردر|اوردر) بتاعي|my order|where is my order|order status/i.test(lower)) {
    if (!user) {
      return ok({
        reply: isAr
          ? 'لمتابعة حالة طلباتك مباشرة، سجّل الدخول أولاً من صفحة تسجيل الدخول.'
          : 'Please sign in first to track your live order status.',
        provider: 'zayda-demo-assistant',
        toolsUsed: ['getCustomerOrders'],
        products: [],
      });
    }
    const myOrders = state.orders.filter((o) => o.customerId === user.id);
    if (myOrders.length === 0) {
      return ok({
        reply: isAr ? 'لا توجد طلبات مسجلة في حسابك حالياً.' : 'You have no orders yet.',
        provider: 'zayda-demo-assistant',
        toolsUsed: ['getCustomerOrders'],
        products: [],
      });
    }
    const summary = myOrders
      .slice(0, 3)
      .map((o) => `• ${o.orderNumber} — ${o.orderStatus} (${o.totalAmount} EGP)`)
      .join('\n');
    return ok({
      reply: isAr ? `حالة طلباتك الحالية:\n\n${summary}` : `Your recent orders:\n\n${summary}`,
      provider: 'zayda-demo-assistant',
      toolsUsed: ['getCustomerOrders'],
      products: [],
    });
  }

  let cityFilter = '';
  if (/منصور|mansour/i.test(message)) cityFilter = 'المنصورة';
  else if (/اسكندري|إسكندري|بحري|alex/i.test(message)) cityFilter = 'الإسكندرية';
  else if (/جيز|زايد|دقي|giza|dokki/i.test(message)) cityFilter = 'الجيزة';
  else if (/قاهر|معاد|زمالك|cairo|maadi/i.test(message)) cityFilter = 'القاهرة';

  let catFilter = '';
  if (/كشري|حواوشي|فطير|أكل|اكل|مطعم|meal|koshary/i.test(lower)) catFilter = 'meals';
  else if (/بسبوس|كرواسون|حلويات|مخبز|bakery|pastr/i.test(lower)) catFilter = 'bakery,pastries';
  else if (/بشر|تجميل|شعر|عناية|skincare|beauty|hair/i.test(lower))
    catFilter = 'skincare,beauty,haircare,personal_care';
  else if (/ورد|زهور|flower/i.test(lower)) catFilter = 'flowers_plants';
  else if (/خضار|عصير|ماركت|produce|juice/i.test(lower)) catFilter = 'produce,beverages';

  const normalizedDigits = message.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const priceMatch = normalizedDigits.match(/(\d{2,4})/);
  const maxPrice = priceMatch ? Number(priceMatch[1]) : null;

  let items = state.products
    .map((p) => hydrateProduct(state, p))
    .filter((p) => p.isActive && p.isAvailable && p.quantityAvailable > 0 && p.store?.isApproved);

  if (cityFilter) items = items.filter((p) => matchCity(p.store?.city, cityFilter));
  if (catFilter) {
    const allowed = catFilter.split(',');
    items = items.filter((p) => allowed.includes(p.category));
  }
  if (maxPrice) items = items.filter((p) => p.discountedPrice <= maxPrice);

  if (items.length === 0) {
    items = state.products
      .map((p) => hydrateProduct(state, p))
      .filter((p) => p.isActive && p.isAvailable && p.quantityAvailable > 0 && p.store?.isApproved)
      .slice(0, 4);
  } else {
    items = items.slice(0, 4);
  }

  const lines = items
    .map(
      (p) =>
        `• ${p.name} — ${p.discountedPrice} EGP (بدلاً من ${p.originalPrice} EGP · ${p.store?.name})`
    )
    .join('\n');

  return ok({
    reply: isAr
      ? `إليك أقرب العروض المتاحة الآن:\n\n${lines}`
      : `Here are available offers on ZAYDA:\n\n${lines}`,
    provider: 'zayda-demo-assistant',
    toolsUsed: ['searchDemoCatalog'],
    products: items,
  });
}

export async function handleDemoFallback(rawPath, options = {}) {
  const { method = 'GET', body, authScope = 'user' } = options;
  const [pathname, queryStr = ''] = rawPath.split('?');
  const params = new URLSearchParams(queryStr);
  const state = loadState();
  const user = getDemoSessionUser(state, authScope);

  // Auth
  if (pathname === '/auth/demo-login' && method === 'POST') {
    const role = body?.role || 'customer';
    const target = state.users.find((u) => u.id === ROLE_USERS[role]);
    if (!target) fail('Demo account not found', 404);
    const token = `demo-token:${role}`;
    setStoredToken(token, authScope);
    const store = state.stores.find((s) => s.owner === target.id) || null;
    return ok({ token, user: target, store }, `Signed in as demo ${role}`);
  }

  if (pathname === '/auth/courier-login' && method === 'POST') {
    const phone = String(body?.phone || '').trim();
    const courierCode = String(body?.courierCode || '').trim();
    const courier = state.users.find(
      (u) => u.role === 'delivery' && u.isActive && u.phone === phone
    );
    if (!courier || courierCode !== 'ZAYDA-DELIVERY') {
      fail('Invalid courier phone or access code', 401);
    }
    const token = 'demo-token:delivery';
    setStoredToken(token, 'courier');
    return ok({ token, user: courier }, 'Signed in to courier portal');
  }

  if (pathname === '/auth/google' && method === 'POST') {
    fail('Google Sign-In requires GOOGLE_CLIENT_ID. Use the demo account buttons in MVP Demo mode.', 400);
  }

  if (pathname === '/auth/me' && method === 'GET') {
    if (!user) fail('Authentication required', 401);
    const store = state.stores.find((s) => s.owner === user.id) || null;
    return ok({ user, store });
  }

  if (pathname === '/auth/me' && method === 'PATCH') {
    if (!user) fail('Authentication required', 401);
    if (body?.name !== undefined) user.name = body.name;
    if (body?.phone !== undefined) user.phone = body.phone;
    saveState(state);
    return ok({ user }, 'Profile updated');
  }

  if (pathname === '/auth/logout' && method === 'POST') {
    return ok({}, 'Logged out');
  }

  // Products
  if (
    pathname === '/products' ||
    pathname === '/products/featured' ||
    pathname === '/products/surplus' ||
    pathname === '/products/near-expiry'
  ) {
    let list = state.products
      .map((p) => hydrateProduct(state, p))
      .filter((p) => p.isActive && p.isAvailable && p.store?.isApproved);

    if (pathname.endsWith('/featured')) list = list.filter((p) => p.isFeatured);
    if (pathname.endsWith('/surplus')) list = list.filter((p) => p.productType === 'END_OF_DAY_SURPLUS');
    if (pathname.endsWith('/near-expiry')) list = list.filter((p) => p.productType === 'NEAR_EXPIRY');

    const city = params.get('city');
    if (city) list = list.filter((p) => matchCity(p.store?.city, city));

    const category = params.get('category');
    if (category) {
      const cats = category.split(',').map((c) => c.trim());
      list = list.filter((p) => cats.includes(p.category));
    }

    const productType = params.get('productType');
    if (productType) list = list.filter((p) => p.productType === productType);

    const q = (params.get('q') || '').trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.store?.name || '').toLowerCase().includes(q)
      );
    }

    const sort = params.get('sort') || 'newest';
    if (sort === 'discount_desc') list.sort((a, b) => b.discountPercentage - a.discountPercentage);
    else if (sort === 'price_asc') list.sort((a, b) => a.discountedPrice - b.discountedPrice);
    else if (sort === 'price_desc') list.sort((a, b) => b.discountedPrice - a.discountedPrice);

    const limit = Math.max(1, Number(params.get('limit')) || 12);
    const page = Math.max(1, Number(params.get('page')) || 1);
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / limit));
    const items = list.slice((page - 1) * limit, page * limit);
    return ok({ items, pagination: { page, pages, total, limit } });
  }

  if (pathname.startsWith('/products/') && method === 'GET') {
    const id = pathname.replace('/products/', '');
    const product = state.products.find((p) => p._id === id);
    if (!product) fail('Product not found', 404);
    return ok({ product: hydrateProduct(state, product) });
  }

  // Stores
  if (pathname === '/stores' && method === 'GET') {
    let list = state.stores.filter((s) => s.isApproved && s.isActive);
    const city = params.get('city');
    if (city) list = list.filter((s) => matchCity(s.city, city));
    const category = params.get('category');
    if (category) list = list.filter((s) => s.category === category);
    const limit = Number(params.get('limit')) || 12;
    return ok({ items: list.slice(0, limit), pagination: { page: 1, pages: 1, total: list.length } });
  }

  const storeProdMatch = pathname.match(/^\/stores\/([^/]+)\/products$/);
  if (storeProdMatch && method === 'GET') {
    const storeId = storeProdMatch[1];
    const items = state.products
      .filter((p) => p.storeId === storeId && p.isActive && p.isAvailable)
      .map((p) => hydrateProduct(state, p));
    return ok({ items });
  }

  if (pathname.startsWith('/stores/') && method === 'GET') {
    const storeId = pathname.replace('/stores/', '');
    const store = state.stores.find((s) => s._id === storeId);
    if (!store) fail('Store not found', 404);
    const reviews = state.reviews.filter((r) => r.storeId === storeId);
    return ok({ store, reviews });
  }

  // Orders & Reviews
  if (pathname === '/orders/config/checkout' && method === 'GET') {
    return ok({ defaultDeliveryFee: state.settings.defaultDeliveryFee });
  }

  if (pathname === '/orders' && method === 'POST') {
    if (!user) fail('Please sign in first', 401);
    const reqItems = body?.items || [];
    if (reqItems.length === 0) fail('Cart is empty', 400);

    const existingIdem = body?.idempotencyKey
      ? state.orders.find((o) => o.idempotencyKey === body.idempotencyKey)
      : null;
    if (existingIdem) return ok({ order: hydrateOrder(state, existingIdem) });

    let storeId = null;
    let subtotal = 0;
    let discount = 0;
    const orderItems = [];

    for (const reqItem of reqItems) {
      const prod = state.products.find((p) => p._id === reqItem.productId);
      if (!prod) fail('Product not found', 404);
      if (storeId && prod.storeId !== storeId) fail('Single store per order only', 400);
      storeId = prod.storeId;
      const qty = Math.max(1, Number(reqItem.quantity) || 1);
      if (prod.quantityAvailable < qty) fail(`Insufficient stock for ${prod.name}`, 409);

      prod.quantityAvailable -= qty;
      const lineSub = prod.discountedPrice * qty;
      subtotal += lineSub;
      discount += (prod.originalPrice - prod.discountedPrice) * qty;
      orderItems.push({
        product: prod._id,
        productNameSnapshot: prod.name,
        unitPriceSnapshot: prod.discountedPrice,
        originalPriceSnapshot: prod.originalPrice,
        quantity: qty,
        subtotal: lineSub,
      });
    }

    const deliveryMethod = body?.deliveryMethod === 'PICKUP' ? 'PICKUP' : 'DELIVERY';
    const deliveryFee = deliveryMethod === 'DELIVERY' ? Number(state.settings.defaultDeliveryFee) : 0;
    const totalAmount = subtotal + deliveryFee;
    const store = state.stores.find((s) => s._id === storeId);
    const commission = Number(((subtotal * state.settings.commissionPercent) / 100).toFixed(2));

    const order = {
      _id: `order-demo-${Date.now()}`,
      orderNumber: `ZYD-${Math.floor(1000 + Math.random() * 9000)}`,
      idempotencyKey: body?.idempotencyKey || '',
      customerId: user.id,
      storeId,
      items: orderItems,
      subtotal,
      deliveryFee,
      discount,
      totalAmount,
      financials: {
        grossOrderValue: subtotal,
        commissionPercent: state.settings.commissionPercent,
        platformCommission: commission,
        merchantNetEarnings: Number((subtotal - commission).toFixed(2)),
        deliveryFee,
        courierCost: deliveryMethod === 'DELIVERY' ? state.settings.courierCost : 0,
        platformContributionMargin: commission,
      },
      deliveryMethod,
      deliveryAddress: deliveryMethod === 'DELIVERY' ? body?.deliveryAddress || '' : store?.address || '',
      customerPhone: body?.customerPhone || user.phone || '',
      notes: body?.notes || '',
      paymentMethod: body?.paymentMethod || 'CASH_ON_DELIVERY',
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING',
      assignedDeliveryPerson: null,
      createdAt: new Date().toISOString(),
    };

    state.orders.unshift(order);
    saveState(state);
    return ok({ order: hydrateOrder(state, order) }, 'Order created');
  }

  if (pathname === '/orders/my' && method === 'GET') {
    if (!user) fail('Authentication required', 401);
    const items = state.orders
      .filter((o) => o.customerId === user.id)
      .map((o) => hydrateOrder(state, o));
    return ok({ items });
  }

  const cancelMatch = pathname.match(/^\/orders\/([^/]+)\/cancel$/);
  if (cancelMatch && method === 'PATCH') {
    if (!user) fail('Authentication required', 401);
    const order = state.orders.find((o) => o._id === cancelMatch[1]);
    if (!order) fail('Order not found', 404);
    order.orderStatus = 'CANCELLED';
    saveState(state);
    return ok({ order: hydrateOrder(state, order) });
  }

  if (pathname === '/reviews' && method === 'POST') {
    if (!user) fail('Authentication required', 401);
    const order = state.orders.find((o) => o._id === body?.orderId);
    const review = {
      _id: `review-${Date.now()}`,
      storeId: order?.storeId || 'store-bakery',
      orderId: body?.orderId,
      rating: Number(body?.rating) || 5,
      comment: body?.comment || '',
      customer: { id: user.id, name: user.name },
      createdAt: new Date().toISOString(),
    };
    state.reviews.unshift(review);
    saveState(state);
    return ok({ review }, 'Review submitted');
  }

  // Merchant
  if (pathname === '/merchant/application' && method === 'POST') {
    const newStore = {
      _id: `store-${Date.now()}`,
      owner: user?.id || `guest-${Date.now()}`,
      name: body?.name || 'New Store',
      description: body?.description || '',
      category: body?.category || 'bakery',
      address: body?.address || '',
      city: body?.city || 'القاهرة',
      phone: body?.phone || '',
      openingHours: body?.openingHours || '09:00 ص - 11:00 م',
      logo: '/assets/stores/logo-bakery.jpg',
      applicationStatus: 'PENDING',
      isApproved: false,
      isActive: true,
      averageRating: 0,
      reviewCount: 0,
    };
    state.stores.unshift(newStore);
    saveState(state);
    return ok({ store: newStore }, 'Application submitted');
  }

  if (pathname === '/merchant/profile' && method === 'GET') {
    const store = user ? state.stores.find((s) => s.owner === user.id) || null : null;
    return ok({ store });
  }

  if (pathname === '/merchant/dashboard' && method === 'GET') {
    if (!user) fail('Authentication required', 401);
    const store = state.stores.find((s) => s.owner === user.id) || state.stores[0];
    const myProds = state.products.filter((p) => p.storeId === store._id && p.isActive);
    const myOrders = state.orders.filter((o) => o.storeId === store._id);
    const grossSales = myOrders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
    const netEarnings = myOrders.reduce((sum, o) => sum + (o.financials?.merchantNetEarnings || 0), 0);
    return ok({
      store,
      stats: {
        availableProducts: myProds.filter((p) => p.quantityAvailable > 0).length,
        activeOrders: myOrders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.orderStatus)).length,
        grossSales,
        netEarnings,
      },
    });
  }

  if (pathname === '/merchant/products' && method === 'GET') {
    const store = state.stores.find((s) => s.owner === user?.id) || state.stores[0];
    const items = state.products
      .filter((p) => p.storeId === store._id && p.isActive)
      .map((p) => hydrateProduct(state, p));
    return ok({ items });
  }

  if (pathname === '/merchant/products' && method === 'POST') {
    const store = state.stores.find((s) => s.owner === user?.id) || state.stores[0];
    const originalPrice = Number(body?.originalPrice) || 100;
    const discountedPrice = Number(body?.discountedPrice) || 50;
    const prod = {
      _id: `prod-${Date.now()}`,
      name: body?.name || 'منتج جديد',
      description: body?.description || '',
      images: body?.images?.length ? body.images : ['/assets/gallery-box.jpg'],
      category: body?.category || 'bakery',
      productType: body?.productType || 'END_OF_DAY_SURPLUS',
      storeId: store._id,
      originalPrice,
      discountedPrice,
      discountPercentage: Math.round(((originalPrice - discountedPrice) / originalPrice) * 100),
      quantityAvailable: Number(body?.quantityAvailable) || 10,
      expiryDate: body?.expiryDate || null,
      storageInstructions: body?.storageInstructions || '',
      allergens: body?.allergens || [],
      isFeatured: false,
      isAvailable: true,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    state.products.unshift(prod);
    saveState(state);
    return ok({ product: hydrateProduct(state, prod) });
  }

  const merchantProdMatch = pathname.match(/^\/merchant\/products\/([^/]+)$/);
  if (merchantProdMatch && method === 'PATCH') {
    const prod = state.products.find((p) => p._id === merchantProdMatch[1]);
    if (!prod) fail('Product not found', 404);
    Object.assign(prod, body);
    saveState(state);
    return ok({ product: hydrateProduct(state, prod) });
  }
  if (merchantProdMatch && method === 'DELETE') {
    const prod = state.products.find((p) => p._id === merchantProdMatch[1]);
    if (prod) prod.isActive = false;
    saveState(state);
    return ok({});
  }

  if (pathname === '/merchant/orders' && method === 'GET') {
    const store = state.stores.find((s) => s.owner === user?.id) || state.stores[0];
    const items = state.orders
      .filter((o) => o.storeId === store._id)
      .map((o) => hydrateOrder(state, o));
    return ok({ items });
  }

  const merchantOrdMatch = pathname.match(/^\/merchant\/orders\/([^/]+)\/status$/);
  if (merchantOrdMatch && method === 'PATCH') {
    const order = state.orders.find((o) => o._id === merchantOrdMatch[1]);
    if (!order) fail('Order not found', 404);
    order.orderStatus = body?.status || order.orderStatus;
    saveState(state);
    return ok({ order: hydrateOrder(state, order) });
  }

  if (pathname === '/uploads/image' && method === 'POST') {
    return ok({ url: '/assets/gallery-box.jpg' });
  }

  // Delivery
  if (pathname === '/delivery/orders' && method === 'GET') {
    if (!user || user.role !== 'delivery') fail('Delivery access required', 403);
    const items = state.orders
      .filter((o) => o.deliveryMethod === 'DELIVERY' && o.assignedDeliveryPerson === user.id)
      .map((o) => hydrateOrder(state, o));
    return ok({ items });
  }

  const delivMatch = pathname.match(/^\/delivery\/orders\/([^/]+)\/status$/);
  if (delivMatch && method === 'PATCH') {
    const order = state.orders.find((o) => o._id === delivMatch[1]);
    if (!order) fail('Order not found', 404);
    order.orderStatus = body?.status || order.orderStatus;
    if (order.orderStatus === 'DELIVERED') order.paymentStatus = 'PAID';
    saveState(state);
    return ok({ order: hydrateOrder(state, order) });
  }

  // Admin
  if (pathname === '/admin/stats' && method === 'GET') {
    const grossOrderValue = state.orders.reduce((s, o) => s + (o.subtotal || 0), 0);
    const platformCommissionRevenue = state.orders.reduce(
      (s, o) => s + (o.financials?.platformCommission || 0),
      0
    );
    return ok({
      stats: {
        totalUsers: state.users.length,
        pendingApplications: state.stores.filter((s) => s.applicationStatus === 'PENDING').length,
        grossOrderValue,
        platformCommissionRevenue,
      },
    });
  }

  if (pathname === '/admin/users' && method === 'GET') {
    return ok({ items: state.users });
  }

  const adminUserMatch = pathname.match(/^\/admin\/users\/([^/]+)$/);
  if (adminUserMatch && method === 'PATCH') {
    const target = state.users.find((u) => u.id === adminUserMatch[1]);
    if (target) Object.assign(target, body);
    saveState(state);
    return ok({ user: target });
  }

  if (pathname === '/admin/merchants/applications' && method === 'GET') {
    const items = state.stores.map((s) => ({
      ...s,
      owner: state.users.find((u) => u.id === s.owner) || { email: 'merchant@zayda.app' },
    }));
    return ok({ items });
  }

  const adminAppMatch = pathname.match(/^\/admin\/merchants\/applications\/([^/]+)$/);
  if (adminAppMatch && method === 'PATCH') {
    const store = state.stores.find((s) => s._id === adminAppMatch[1]);
    if (store) {
      store.applicationStatus = body?.status || 'APPROVED';
      store.isApproved = store.applicationStatus === 'APPROVED';
    }
    saveState(state);
    return ok({ store });
  }

  if (pathname === '/admin/orders' && method === 'GET') {
    return ok({ items: state.orders.map((o) => hydrateOrder(state, o)) });
  }

  const assignDelivMatch = pathname.match(/^\/admin\/orders\/([^/]+)\/assign-delivery$/);
  if (assignDelivMatch && method === 'PATCH') {
    const order = state.orders.find((o) => o._id === assignDelivMatch[1]);
    if (order) order.assignedDeliveryPerson = body?.deliveryPersonId || 'demo-user-delivery';
    saveState(state);
    return ok({ order: hydrateOrder(state, order) });
  }

  if (pathname === '/admin/settings' && method === 'GET') {
    return ok({ settings: state.settings });
  }
  if (pathname === '/admin/settings' && method === 'PATCH') {
    state.settings = { ...state.settings, ...body };
    saveState(state);
    return ok({ settings: state.settings });
  }

  // Feedback & AI
  if (pathname === '/feedback' && method === 'POST') {
    const entry = { ...body, _id: `fb-${Date.now()}`, createdAt: new Date().toISOString() };
    state.feedback.unshift(entry);
    saveState(state);
    return ok({ feedback: entry }, 'Feedback received');
  }

  if (pathname === '/ai/chat' && method === 'POST') {
    return runAiChat(state, body?.message || '', user);
  }

  fail(`Demo route not found: ${pathname}`, 404);
}
