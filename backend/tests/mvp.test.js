import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { setGoogleTokenVerifierForTest } from '../src/services/auth.service.js';
import { executeAiTool } from '../src/services/ai.tools.js';
import { User } from '../src/models/User.js';

let mongod;
let app;

const MOCK_GOOGLE_USERS = {
  'token-customer-1': {
    googleId: 'g-sub-customer-1',
    email: 'sara@example.com',
    name: 'Sara Customer',
    avatar: 'https://example.com/sara.png',
    emailVerified: true,
  },
  'token-customer-2': {
    googleId: 'g-sub-customer-2',
    email: 'omar@example.com',
    name: 'Omar Customer',
    avatar: '',
    emailVerified: true,
  },
  'token-merchant-1': {
    googleId: 'g-sub-merchant-1',
    email: 'baker@example.com',
    name: 'Hany Baker',
    avatar: '',
    emailVerified: true,
  },
  'token-admin': {
    googleId: 'g-sub-admin-1',
    email: 'admin@zayda.app',
    name: 'Admin User',
    avatar: '',
    emailVerified: true,
  },
  'token-delivery': {
    googleId: 'g-sub-delivery-1',
    email: 'courier@zayda.app',
    name: 'Karim Courier',
    avatar: '',
    emailVerified: true,
  },
  'token-unverified': {
    googleId: 'g-sub-unverified',
    email: 'unverified@example.com',
    name: 'Unverified',
    avatar: '',
    emailVerified: false,
  },
};

describe('ZAYDA Full-Stack MVP Backend Integration Tests', () => {
  let customerToken;
  let customer2Token;
  let merchantToken;
  let adminToken;
  let deliveryToken;
  let deliveryUserId;
  let storeId;
  let surplusProductId;
  let nearExpiryProductId;
  let createdOrderId;
  let createdOrderNumber;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDB(mongod.getUri());

    setGoogleTokenVerifierForTest(async (idToken) => {
      const profile = MOCK_GOOGLE_USERS[idToken];
      if (!profile) {
        const err = new Error('Invalid Google token');
        err.statusCode = 401;
        throw err;
      }
      return profile;
    });

    app = createApp();
  });

  after(async () => {
    setGoogleTokenVerifierForTest(null);
    await disconnectDB();
    if (mongod) await mongod.stop();
  });

  it('1. Rejects unverified Google email and issues JWT with default customer role for verified user', async () => {
    const unverifiedRes = await request(app)
      .post('/api/auth/google')
      .send({ idToken: 'token-unverified' });
    assert.equal(unverifiedRes.status, 403);

    const custRes = await request(app)
      .post('/api/auth/google')
      .send({ idToken: 'token-customer-1' });
    assert.equal(custRes.status, 200);
    assert.equal(custRes.body.success, true);
    assert.equal(custRes.body.data.user.role, 'customer');
    assert.ok(custRes.body.data.token);
    customerToken = custRes.body.data.token;

    // Customer cannot self-promote role via PATCH /api/auth/me
    const patchRes = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'Sara Updated', role: 'admin' });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.user.role, 'customer');

    // Create second customer, future merchant, admin, and delivery users
    customer2Token = (
      await request(app).post('/api/auth/google').send({ idToken: 'token-customer-2' })
    ).body.data.token;

    merchantToken = (
      await request(app).post('/api/auth/google').send({ idToken: 'token-merchant-1' })
    ).body.data.token;

    const adminLogin = await request(app)
      .post('/api/auth/google')
      .send({ idToken: 'token-admin' });
    await User.findByIdAndUpdate(adminLogin.body.data.user.id, { role: 'admin' });
    adminToken = (
      await request(app).post('/api/auth/google').send({ idToken: 'token-admin' })
    ).body.data.token;

    const deliveryLogin = await request(app)
      .post('/api/auth/google')
      .send({ idToken: 'token-delivery' });
    deliveryUserId = deliveryLogin.body.data.user.id;
    await User.findByIdAndUpdate(deliveryUserId, { role: 'delivery', phone: '01099887766' });

    const badCourierRes = await request(app)
      .post('/api/auth/courier-login')
      .send({ phone: '01099887766', courierCode: 'WRONG-CODE' });
    assert.equal(badCourierRes.status, 401);

    const courierPortalRes = await request(app)
      .post('/api/auth/courier-login')
      .send({ phone: '01099887766', courierCode: 'ZAYDA-DELIVERY' });
    assert.equal(courierPortalRes.status, 200);
    assert.equal(courierPortalRes.body.data.user.role, 'delivery');
    deliveryToken = courierPortalRes.body.data.token;
  });

  it('2. Enforces merchant application approval before publishing products', async () => {
    // Merchant submits application
    const appRes = await request(app)
      .post('/api/merchant/application')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({
        name: 'Maadi Bakery',
        description: 'Fresh croissants and breads',
        category: 'bakery',
        address: '10 Road 9, Maadi',
        city: 'Cairo',
        phone: '01012345678',
      });
    assert.equal(appRes.status, 201);
    assert.equal(appRes.body.data.store.applicationStatus, 'PENDING');
    storeId = appRes.body.data.store._id;

    // Unapproved user cannot publish products yet
    const blockedRes = await request(app)
      .post('/api/merchant/products')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({
        name: 'Blocked Croissant',
        category: 'bakery',
        productType: 'END_OF_DAY_SURPLUS',
        originalPrice: 100,
        discountedPrice: 50,
        quantityAvailable: 5,
      });
    assert.equal(blockedRes.status, 403);

    // Admin approves merchant application
    const approveRes = await request(app)
      .patch(`/api/admin/merchants/applications/${storeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'APPROVED' });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.store.isApproved, true);

    // Re-authenticate merchant to reflect approved role
    merchantToken = (
      await request(app).post('/api/auth/google').send({ idToken: 'token-merchant-1' })
    ).body.data.token;
  });

  it('3. Validates product rules (discount <= original, near-expiry date, no expired items)', async () => {
    // Reject discountedPrice > originalPrice
    const badPriceRes = await request(app)
      .post('/api/merchant/products')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({
        name: 'Invalid Price Box',
        category: 'bakery',
        productType: 'END_OF_DAY_SURPLUS',
        originalPrice: 50,
        discountedPrice: 80,
        quantityAvailable: 5,
      });
    assert.equal(badPriceRes.status, 400);

    // Reject NEAR_EXPIRY without expiryDate
    const missingExpiryRes = await request(app)
      .post('/api/merchant/products')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({
        name: 'Yogurt Pack',
        category: 'dairy',
        productType: 'NEAR_EXPIRY',
        originalPrice: 90,
        discountedPrice: 45,
        quantityAvailable: 5,
      });
    assert.equal(missingExpiryRes.status, 400);

    // Create valid END_OF_DAY_SURPLUS product
    const surplusRes = await request(app)
      .post('/api/merchant/products')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({
        name: 'Croissant Surplus Box',
        description: '4 flaky butter croissants',
        category: 'bakery',
        productType: 'END_OF_DAY_SURPLUS',
        originalPrice: 160,
        discountedPrice: 80,
        quantityAvailable: 3,
        allergens: ['gluten', 'dairy'],
        storageInstructions: 'Keep dry and consume within 24 hours.',
      });
    assert.equal(surplusRes.status, 201);
    assert.equal(surplusRes.body.data.product.discountPercentage, 50);
    surplusProductId = surplusRes.body.data.product._id;

    // Create valid NEAR_EXPIRY product
    const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const nearRes = await request(app)
      .post('/api/merchant/products')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({
        name: 'Organic Milk Pack',
        category: 'dairy',
        productType: 'NEAR_EXPIRY',
        originalPrice: 200,
        discountedPrice: 120,
        quantityAvailable: 5,
        expiryDate: futureDate,
      });
    assert.equal(nearRes.status, 201);
    nearExpiryProductId = nearRes.body.data.product._id;

    // Marketplace filtering: maxPrice=100 returns only Croissant Surplus Box (80 EGP)
    const listRes = await request(app).get('/api/products?maxPrice=100');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.items.length, 1);
    assert.equal(listRes.body.data.items[0]._id, surplusProductId);
  });

  it('4. Enforces atomic inventory, server-side pricing, financials, and idempotency on orders', async () => {
    const idempotencyKey = 'order-idem-test-0001';
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId: surplusProductId, quantity: 2 }],
        deliveryMethod: 'DELIVERY',
        deliveryAddress: '12 Degla St, Maadi, Cairo',
        customerPhone: '01099998888',
        idempotencyKey,
      });

    assert.equal(orderRes.status, 201);
    const order = orderRes.body.data.order;
    createdOrderId = order._id;
    createdOrderNumber = order.orderNumber;
    assert.equal(order.subtotal, 160); // 2 * 80 from DB
    assert.equal(order.deliveryFee, 25);
    assert.equal(order.totalAmount, 185);
    assert.equal(order.financials.platformCommission, 24); // 15% of 160
    assert.equal(order.financials.merchantNetEarnings, 136); // 160 - 24
    assert.equal(order.financials.platformContributionMargin, 34); // 24 + 25 - 15

    // Duplicate submission with same idempotencyKey returns existing order without double decrement
    const dupRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId: surplusProductId, quantity: 2 }],
        deliveryMethod: 'DELIVERY',
        deliveryAddress: '12 Degla St, Maadi, Cairo',
        customerPhone: '01099998888',
        idempotencyKey,
      });
    assert.equal(dupRes.status, 200);
    assert.equal(dupRes.body.data.order._id, createdOrderId);

    // Overselling prevention: only 1 left, requesting 2 must fail with 409
    const oversellRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer2Token}`)
      .send({
        items: [{ productId: surplusProductId, quantity: 2 }],
        deliveryMethod: 'PICKUP',
        customerPhone: '01077776666',
      });
    assert.equal(oversellRes.status, 409);

    // Customer 2 cannot view Customer 1's order
    const forbiddenOrderRes = await request(app)
      .get(`/api/orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${customer2Token}`);
    assert.equal(forbiddenOrderRes.status, 403);
  });

  it('5. Completes Merchant -> Admin Delivery Assignment -> Delivery -> Customer Review flow', async () => {
    // Merchant accepts -> prepares -> ready for pickup
    for (const status of ['ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP']) {
      const res = await request(app)
        .patch(`/api/merchant/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${merchantToken}`)
        .send({ status });
      assert.equal(res.status, 200);
      assert.equal(res.body.data.order.orderStatus, status);
    }

    // Delivery user sees 0 orders before assignment
    const beforeAssign = await request(app)
      .get('/api/delivery/orders')
      .set('Authorization', `Bearer ${deliveryToken}`);
    assert.equal(beforeAssign.status, 200);
    assert.equal(beforeAssign.body.data.items.length, 0);

    // Admin assigns delivery user
    const assignRes = await request(app)
      .patch(`/api/admin/orders/${createdOrderId}/assign-delivery`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ deliveryPersonId: deliveryUserId });
    assert.equal(assignRes.status, 200);

    // Delivery user marks OUT_FOR_DELIVERY -> DELIVERED
    const outRes = await request(app)
      .patch(`/api/delivery/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${deliveryToken}`)
      .send({ status: 'OUT_FOR_DELIVERY' });
    assert.equal(outRes.status, 200);

    const deliveredRes = await request(app)
      .patch(`/api/delivery/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${deliveryToken}`)
      .send({ status: 'DELIVERED' });
    assert.equal(deliveredRes.status, 200);
    assert.equal(deliveredRes.body.data.order.paymentStatus, 'PAID');

    // Customer submits review after DELIVERED
    const reviewRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId: createdOrderId, rating: 5, comment: 'Fresh and great value!' });
    assert.equal(reviewRes.status, 201);
  });

  it('6. Verifies ZAYDA AI controlled DB tools and access isolation', async () => {
    // Budget search under 100 EGP returns real DB product (80 EGP) and excludes 120 EGP item
    const budgetSearch = await executeAiTool('searchProducts', { maxPrice: 100 }, null);
    assert.equal(budgetSearch.count, 1);
    assert.equal(budgetSearch.products[0].name, 'Croissant Surplus Box');

    // Allergen details come strictly from merchant data
    const details = await executeAiTool('getProductDetails', { productId: surplusProductId }, null);
    assert.equal(details.found, true);
    assert.deepEqual(details.product.allergens, ['gluten', 'dairy']);

    const noAllergens = await executeAiTool(
      'getProductDetails',
      { productId: nearExpiryProductId },
      null
    );
    assert.equal(noAllergens.product.allergenInfoAvailable, false);

    // Unauthenticated user cannot read personal orders
    const unauthOrders = await executeAiTool('getCustomerOrders', {}, null);
    assert.equal(unauthOrders.authenticated, false);

    // Authenticated user sees ONLY their own order
    const customer1 = await User.findOne({ googleId: 'g-sub-customer-1' });
    const customer2 = await User.findOne({ googleId: 'g-sub-customer-2' });

    const c1Order = await executeAiTool(
      'getOrderStatus',
      { orderNumber: createdOrderNumber },
      customer1
    );
    assert.equal(c1Order.found, true);
    assert.equal(c1Order.order.orderStatus, 'DELIVERED');

    const c2Order = await executeAiTool(
      'getOrderStatus',
      { orderNumber: createdOrderNumber },
      customer2
    );
    assert.equal(c2Order.found, false);

    // POST /api/ai/chat works gracefully even when GEMINI_API_KEY is unset
    const aiRes = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'عايز وجبة بأقل من 100 جنيه' });
    assert.equal(aiRes.status, 200);
    assert.equal(aiRes.body.success, true);
    assert.ok(aiRes.body.data.reply);
  });
});
