import { User } from '../models/User.js';
import { Store } from '../models/Store.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { Review } from '../models/Review.js';
import { PlatformSetting } from '../models/PlatformSetting.js';

const hoursFromNow = (h) => new Date(Date.now() + h * 60 * 60 * 1000);
const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

export async function seedDemoData() {
  await PlatformSetting.findOneAndUpdate(
    { key: 'default' },
    { key: 'default', commissionPercent: 15, defaultDeliveryFee: 25, courierCost: 15 },
    { upsert: true, new: true }
  );

  // 6 Flagship Merchants + Customer, Delivery, Admin, and 1 Pending Merchant Application
  const [
    adminUser,
    customerUser,
    merchantBakery,
    merchantBeauty,
    merchantFlowers,
    merchantMarket,
    merchantMansoura,
    merchantAlex,
    pendingMerchantUser,
    deliveryUser,
  ] = await Promise.all([
    User.findOneAndUpdate(
      { googleId: 'demo-google-admin-001' },
      {
        googleId: 'demo-google-admin-001',
        email: 'admin.demo@zayda.app',
        name: 'إدارة ZAYDA',
        role: 'admin',
        phone: '01000000001',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-customer-001' },
      {
        googleId: 'demo-google-customer-001',
        email: 'sara.demo@zayda.app',
        name: 'سارة أحمد',
        role: 'customer',
        phone: '01011223344',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-merchant-001' },
      {
        googleId: 'demo-google-merchant-001',
        email: 'bakery.demo@zayda.app',
        name: 'أحمد منصور — لقمة هنية',
        role: 'merchant',
        phone: '01022334455',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-merchant-beauty' },
      {
        googleId: 'demo-google-merchant-beauty',
        email: 'beauty.demo@zayda.app',
        name: 'ندى شريف — بيوتي آند جلو',
        role: 'merchant',
        phone: '01077889900',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-merchant-flowers' },
      {
        googleId: 'demo-google-merchant-flowers',
        email: 'flowers.demo@zayda.app',
        name: 'سلمى عادل — جاردينيا',
        role: 'merchant',
        phone: '01133445566',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-merchant-004' },
      {
        googleId: 'demo-google-merchant-004',
        email: 'market.demo@zayda.app',
        name: 'محمود سعيد — خير النيل',
        role: 'merchant',
        phone: '01055667788',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-merchant-mansoura' },
      {
        googleId: 'demo-google-merchant-mansoura',
        email: 'mansoura.demo@zayda.app',
        name: 'كريم العشري — طبلية الدلتا',
        role: 'merchant',
        phone: '0502233445',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-merchant-alex' },
      {
        googleId: 'demo-google-merchant-alex',
        email: 'alex.demo@zayda.app',
        name: 'مريم فوزي — سفرة بحري',
        role: 'merchant',
        phone: '034255667',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-pending-001' },
      {
        googleId: 'demo-google-pending-001',
        email: 'newstore.demo@zayda.app',
        name: 'نور الدين — متجر كير بلس المعادي',
        role: 'customer',
        phone: '01199887766',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { googleId: 'demo-google-delivery-001' },
      {
        googleId: 'demo-google-delivery-001',
        email: 'courier.demo@zayda.app',
        name: 'إسلام محمود (مندوب توصيل)',
        role: 'delivery',
        phone: '01099887766',
        isActive: true,
      },
      { upsert: true, new: true }
    ),
  ]);

  // 6 Curated Flagship Stores (Cairo, Giza/Zayed, Mansoura & Alexandria)
  const [bakeryStore, beautyStore, flowersStore, marketStore, mansouraStore, alexStore] = await Promise.all([
    Store.findOneAndUpdate(
      { owner: merchantBakery._id },
      {
        name: 'مخبز ومطبخ لقمة هنية — المعادي',
        description: 'مخبوزات طازجة يومياً ووجبات مصرية أصيلة من فائض نهاية اليوم بخصم حتى 55%.',
        owner: merchantBakery._id,
        category: 'bakery',
        address: '14 شارع 9، المعادي، القاهرة',
        city: 'القاهرة',
        phone: '01022334455',
        openingHours: '07:00 ص - 11:30 م',
        logo: '/assets/stores/logo-bakery.jpg',
        coverImage: '/assets/stores/logo-bakery.jpg',
        applicationStatus: 'APPROVED',
        isApproved: true,
        isActive: true,
        averageRating: 4.9,
        reviewCount: 1,
      },
      { upsert: true, new: true }
    ),
    Store.findOneAndUpdate(
      { owner: merchantBeauty._id },
      {
        name: 'بيوتي آند جلو — الزمالك',
        description: 'منتجات أصلية ومختومة في العناية بالبشرة، التجميل، العناية بالشعر، والعناية الشخصية بخصومات حتى 55%.',
        owner: merchantBeauty._id,
        category: 'skincare',
        address: '19 شارع البرازيل، الزمالك، القاهرة',
        city: 'القاهرة',
        phone: '01077889900',
        openingHours: '10:00 ص - 11:00 م',
        logo: '/assets/stores/logo-beauty.jpg',
        coverImage: '/assets/stores/logo-beauty.jpg',
        applicationStatus: 'APPROVED',
        isApproved: true,
        isActive: true,
        averageRating: 4.9,
        reviewCount: 0,
      },
      { upsert: true, new: true }
    ),
    Store.findOneAndUpdate(
      { owner: merchantFlowers._id },
      {
        name: 'جاردينيا للزهور والحيوانات الأليفة — الشيخ زايد',
        description: 'بوكيهات ورد طبيعي منسقة يومياً ومستلزمات وطعام الحيوانات الأليفة الأصلية بأسعار مخفضة.',
        owner: merchantFlowers._id,
        category: 'flowers_plants',
        address: 'أركان بلازا، الشيخ زايد، الجيزة',
        city: 'الشيخ زايد',
        phone: '01133445566',
        openingHours: '09:30 ص - 11:00 م',
        logo: '/assets/stores/logo-flowers.jpg',
        coverImage: '/assets/stores/logo-flowers.jpg',
        applicationStatus: 'APPROVED',
        isApproved: true,
        isActive: true,
        averageRating: 4.8,
        reviewCount: 0,
      },
      { upsert: true, new: true }
    ),
    Store.findOneAndUpdate(
      { owner: merchantMarket._id },
      {
        name: 'سوبر ماركت خير النيل — الدقي',
        description: 'خضروات طازجة، ألبان، عصائر طبيعية، وفيتامينات ومكملات غذائية آمنة بخصومات قريبة الصلاحية.',
        owner: merchantMarket._id,
        category: 'supermarket',
        address: '22 شارع التحرير، الدقي، الجيزة',
        city: 'الجيزة',
        phone: '01055667788',
        openingHours: '08:30 ص - 01:00 ص',
        logo: '/assets/stores/logo-market.jpg',
        coverImage: '/assets/stores/logo-market.jpg',
        applicationStatus: 'APPROVED',
        isApproved: true,
        isActive: true,
        averageRating: 4.7,
        reviewCount: 0,
      },
      { upsert: true, new: true }
    ),
    Store.findOneAndUpdate(
      { owner: merchantMansoura._id },
      {
        name: 'طبلية الدلتا — المنصورة',
        description: 'كشري مصري أصيل، فطير مشلتت بالسمن البلدي، ومأكولات دلتاوية طازجة من فائض نهاية اليوم بخصم حتى 55%.',
        owner: merchantMansoura._id,
        category: 'restaurant',
        address: 'شارع الجمهورية، أمام جامعة المنصورة، المنصورة',
        city: 'المنصورة',
        phone: '0502233445',
        openingHours: '10:00 ص - 01:00 ص',
        logo: '/assets/stores/logo-mansoura.jpg',
        coverImage: '/assets/stores/logo-mansoura.jpg',
        applicationStatus: 'APPROVED',
        isApproved: true,
        isActive: true,
        averageRating: 4.9,
        reviewCount: 0,
      },
      { upsert: true, new: true }
    ),
    Store.findOneAndUpdate(
      { owner: merchantAlex._id },
      {
        name: 'سفرة بحري — الإسكندرية',
        description: 'حواوشي بلدي مقرمش وبسبوسة بالقشطة والمكسرات طازجة يومياً من قلب الإسكندرية بأسعار مخفضة.',
        owner: merchantAlex._id,
        category: 'restaurant',
        address: 'طريق الجيش، سان ستيفانو، الإسكندرية',
        city: 'الإسكندرية',
        phone: '034255667',
        openingHours: '09:30 ص - 12:30 ص',
        logo: '/assets/stores/logo-alex.jpg',
        coverImage: '/assets/stores/logo-alex.jpg',
        applicationStatus: 'APPROVED',
        isApproved: true,
        isActive: true,
        averageRating: 4.8,
        reviewCount: 0,
      },
      { upsert: true, new: true }
    ),
  ]);

  // 1 Pending Merchant Application (for Admin review walkthrough)
  await Store.findOneAndUpdate(
    { owner: pendingMerchantUser._id },
    {
      name: 'كير بلس — طلب انضمام قيد المراجعة',
      description: 'منتجات عناية شخصية وبشرة وشعر في دجلة المعادي.',
      owner: pendingMerchantUser._id,
      category: 'personal_care',
      address: 'شارع 216، دجلة، المعادي، القاهرة',
      city: 'القاهرة',
      phone: '01199887766',
      openingHours: '10:00 ص - 11:00 م',
      applicationStatus: 'PENDING',
      isApproved: false,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  // 11 Curated Products — verified single-product items on pure white (#FFFFFF)
  const demoProducts = [
    // 1. Bakery (لقمة هنية)
    {
      name: 'بوكس كرواسون بالزبدة نهاية اليوم (6 قطع)',
      description: 'كرواسون فرنسي طازج بالزبدة الطبيعية مخبوز اليوم بخصم نهاية اليوم.',
      images: ['/assets/products/croissant-box.jpg'],
      category: 'bakery',
      productType: 'END_OF_DAY_SURPLUS',
      store: bakeryStore._id,
      originalPrice: 170,
      discountedPrice: 75,
      quantityAvailable: 14,
      preparationDate: new Date(),
      pickupDeadline: hoursFromNow(5),
      storageInstructions: 'يُحفظ في مكان جاف ويُفضل تسخينه خفيفاً قبل الأكل.',
      allergens: ['gluten', 'dairy', 'eggs'],
      isFeatured: true,
    },

    // 2. Beauty, Skincare, Haircare & Personal Care (بيوتي آند جلو)
    {
      name: 'مجموعة سيروم فيتامين سي + كريم + واقي شمس SPF50',
      description: 'مجموعة عناية بالبشرة أصلية ومختومة — متبقي 3 أشهر على تاريخ الصلاحية بخصم 54%.',
      images: ['/assets/products/skincare.jpg'],
      category: 'skincare',
      productType: 'NEAR_EXPIRY',
      store: beautyStore._id,
      originalPrice: 680,
      discountedPrice: 310,
      quantityAvailable: 10,
      expiryDate: daysFromNow(90),
      storageInstructions: 'يُحفظ في مكان بارد وجاف بعيداً عن الشمس.',
      allergens: [],
      isFeatured: true,
    },
    {
      name: 'كريم مرطب بالهيالورونيك أسيد للبشرة الحساسة',
      description: 'عبوة أصلية فائض مخزون موسمي بخصم كبير وصلاحية آمنة ومضمونة.',
      images: ['/assets/products/skincare-cream.jpg'],
      category: 'skincare',
      productType: 'NEAR_EXPIRY',
      store: beautyStore._id,
      originalPrice: 420,
      discountedPrice: 195,
      quantityAvailable: 14,
      expiryDate: daysFromNow(75),
      storageInstructions: 'يُغلق جيداً بعد الاستخدام ويُحفظ في درجة حرارة الغرفة.',
      allergens: [],
      isFeatured: true,
    },
    {
      name: 'مجموعة مكياج كاملة: باليت ألوان + روج مات + ماسكارا',
      description: 'مجموعة تجميل أصلية غير مفتوحة (فائض عرض موسمي) بخصم 55%.',
      images: ['/assets/products/beauty.jpg'],
      category: 'beauty',
      productType: 'NEAR_EXPIRY',
      store: beautyStore._id,
      originalPrice: 750,
      discountedPrice: 340,
      quantityAvailable: 8,
      expiryDate: daysFromNow(120),
      storageInstructions: 'تُحفظ في مكان جاف بعيداً عن الحرارة.',
      allergens: [],
      isFeatured: true,
    },
    {
      name: 'ثنائي شامبو وبلسم وزيت أرجان للشعر (خالي من السلفات)',
      description: 'مجموعة عناية بالشعر بزيت الأرجان الطبيعي من فائض التوزيع بخصم 48%.',
      images: ['/assets/products/haircare.jpg'],
      category: 'haircare',
      productType: 'NEAR_EXPIRY',
      store: beautyStore._id,
      originalPrice: 460,
      discountedPrice: 240,
      quantityAvailable: 11,
      expiryDate: daysFromNow(100),
      storageInstructions: 'يُحفظ في مكان بارد وجاف.',
      allergens: [],
      isFeatured: true,
    },
    {
      name: 'مجموعة صابون طبيعي بزيت الزيتون والعسل (قطعتان)',
      description: 'صابون طبيعي مرطب للعناية اليومية بالبشرة والجسم من فائض المخزون بخصم 50%.',
      images: ['/assets/products/personal-care-soap.jpg'],
      category: 'personal_care',
      productType: 'END_OF_DAY_SURPLUS',
      store: beautyStore._id,
      originalPrice: 220,
      discountedPrice: 110,
      quantityAvailable: 22,
      storageInstructions: 'يُحفظ في مكان جاف بعيداً عن الرطوبة.',
      allergens: ['honey'],
      isFeatured: true,
    },
    {
      name: 'باقة العناية الشخصية: شاور جل + لوشن مرطب للجسم',
      description: 'منتجات عناية شخصية أصلية صالحة ومختومة (متبقي 4 أشهر على الصلاحية).',
      images: ['/assets/products/personal-care-bottles.jpg'],
      category: 'personal_care',
      productType: 'NEAR_EXPIRY',
      store: beautyStore._id,
      originalPrice: 390,
      discountedPrice: 185,
      quantityAvailable: 12,
      expiryDate: daysFromNow(110),
      storageInstructions: 'يُحفظ في درجة حرارة الغرفة.',
      allergens: [],
      isFeatured: false,
    },

    // 3. Flowers Atelier (جاردينيا)
    {
      name: 'بوكيه ورد طبيعي منسّق اليوم (باقة إنقاذ الزهور)',
      description: 'باقة زهور طبيعية طازجة من تنسيقات اليوم بخصم 56% بدلاً من ذبولها نهاية اليوم.',
      images: ['/assets/products/flowers-bouquet.jpg'],
      category: 'flowers_plants',
      productType: 'END_OF_DAY_SURPLUS',
      store: flowersStore._id,
      originalPrice: 350,
      discountedPrice: 155,
      quantityAvailable: 6,
      preparationDate: new Date(),
      pickupDeadline: hoursFromNow(5),
      storageInstructions: 'تُوضع في ماء بارد نظيف ويُقص طرف السيقان مائلاً لتدوم 5-7 أيام.',
      allergens: ['pollen'],
      isFeatured: true,
    },

    // 4. Fresh Market & Juices (خير النيل)
    {
      name: 'شنطة خضروات وفاكهة وخبز طازج (3.5 كيلو)',
      description: 'خضروات طازجة، جزر، فلفل، ليمون، وبصل أخضر بجودة ممتازة بخصم خاص.',
      images: ['/assets/products/fresh-produce.jpg'],
      category: 'produce',
      productType: 'NEAR_EXPIRY',
      store: marketStore._id,
      originalPrice: 165,
      discountedPrice: 75,
      quantityAvailable: 20,
      expiryDate: daysFromNow(4),
      storageInstructions: 'تُغسل جيداً قبل الاستخدام وتُحفظ في درج الخضروات.',
      allergens: [],
      isFeatured: true,
    },
    {
      name: 'علبة عصير برتقال طبيعي 100% (1 لتر)',
      description: 'عبوة عصير برتقال طبيعي معصور بدون سكر مضاف أو مواد حافظة (فائض مخزون بخصم 55%).',
      images: ['/assets/products/fresh-juices.jpg'],
      category: 'beverages',
      productType: 'NEAR_EXPIRY',
      store: marketStore._id,
      originalPrice: 95,
      discountedPrice: 42,
      quantityAvailable: 16,
      expiryDate: daysFromNow(6),
      storageInstructions: 'يُحفظ مبرداً ويُرج جيداً قبل الاستخدام.',
      allergens: [],
      isFeatured: false,
    },

    // 5. Mansoura Egyptian Kitchen (طبلية الدلتا — المنصورة)
    {
      name: 'طاجن وبوكس كشري مصري كامل بالصلصة والتقلية',
      description: 'كشري مصري طازج مع حمص وعدس وتقلية مقرمشة وعلبة صلصة حارة ودقة من فائض اليوم.',
      images: ['/assets/products/egyptian-koshary.jpg'],
      category: 'meals',
      productType: 'END_OF_DAY_SURPLUS',
      store: mansouraStore._id,
      originalPrice: 120,
      discountedPrice: 55,
      quantityAvailable: 14,
      preparationDate: new Date(),
      pickupDeadline: hoursFromNow(4),
      storageInstructions: 'يُفضل تناوله دافئاً فور الاستلام.',
      allergens: ['gluten'],
      isFeatured: true,
    },
    {
      name: 'فطير مشلتت فلاحي بالسمن البلدي + عسل أبيض وقشطة',
      description: 'فطيرة مشلتتة مورّقة مخبوزة اليوم بالسمن البلدي مع قشطة طازجة وعسل نحل من المنصورة.',
      images: ['/assets/products/feteer-meshaltet.jpg'],
      category: 'meals',
      productType: 'END_OF_DAY_SURPLUS',
      store: mansouraStore._id,
      originalPrice: 190,
      discountedPrice: 88,
      quantityAvailable: 9,
      preparationDate: new Date(),
      pickupDeadline: hoursFromNow(5),
      storageInstructions: 'يُسخّن خفيفاً في الفرن أو على الطاسة قبل التقديم.',
      allergens: ['gluten', 'dairy'],
      isFeatured: true,
    },

    // 6. Alexandria Coastal Kitchen & Sweets (سفرة بحري — الإسكندرية)
    {
      name: 'وجبة حواوشي بلدي مقرمش باللحمة المتبلة (4 أنصاف)',
      description: 'رغيفان حواوشي مصري مقرمش محشوان باللحم البلدي والتوابل مع بقدونس وليمون طازج.',
      images: ['/assets/products/hawawshi.jpg'],
      category: 'meals',
      productType: 'END_OF_DAY_SURPLUS',
      store: alexStore._id,
      originalPrice: 165,
      discountedPrice: 78,
      quantityAvailable: 12,
      preparationDate: new Date(),
      pickupDeadline: hoursFromNow(4),
      storageInstructions: 'يُقدّم ساخناً فور التوصيل.',
      allergens: ['gluten'],
      isFeatured: true,
    },
    {
      name: 'علبة بسبوسة بالقشطة واللوز المحمّص طازجة اليوم',
      description: 'صينية/علبة بسبوسة مرملة بالسمن البلدي والقشطة واللوز من حلويات سفرة بحري نهاية اليوم.',
      images: ['/assets/products/basbousa.jpg'],
      category: 'pastries',
      productType: 'END_OF_DAY_SURPLUS',
      store: alexStore._id,
      originalPrice: 210,
      discountedPrice: 95,
      quantityAvailable: 10,
      preparationDate: new Date(),
      pickupDeadline: hoursFromNow(5),
      storageInstructions: 'تُحفظ مغلقة في مكان بارد وتُؤكل خلال 48 ساعة.',
      allergens: ['gluten', 'dairy', 'nuts'],
      isFeatured: true,
    },
  ];

  const savedProducts = [];
  for (const item of demoProducts) {
    const discountPercentage = Math.round(
      ((item.originalPrice - item.discountedPrice) / item.originalPrice) * 100
    );
    const prod = await Product.findOneAndUpdate(
      { name: item.name, store: item.store },
      { ...item, discountPercentage, isAvailable: true, isActive: true },
      { upsert: true, new: true, runValidators: true }
    );
    savedProducts.push(prod);
  }

  // 3 Demo Orders across stages
  const croissantBox = savedProducts[0];
  const skincareBundle = savedProducts[1];
  const flowersBouquet = savedProducts[7];
  const kosharyProduct = savedProducts[10];

  const deliveredOrder = await Order.findOneAndUpdate(
    { orderNumber: 'ZYD-DEMO-1001' },
    {
      orderNumber: 'ZYD-DEMO-1001',
      idempotencyKey: 'seed-demo-order-1001',
      customer: customerUser._id,
      store: bakeryStore._id,
      items: [
        {
          product: croissantBox._id,
          productNameSnapshot: croissantBox.name,
          unitPriceSnapshot: croissantBox.discountedPrice,
          originalPriceSnapshot: croissantBox.originalPrice,
          quantity: 2,
          subtotal: 150,
        },
      ],
      subtotal: 150,
      deliveryFee: 25,
      discount: 190,
      totalAmount: 175,
      financials: {
        grossOrderValue: 150,
        commissionPercent: 15,
        platformCommission: 22.5,
        merchantNetEarnings: 127.5,
        deliveryFee: 25,
        courierCost: 15,
        platformContributionMargin: 32.5,
      },
      deliveryMethod: 'DELIVERY',
      deliveryAddress: '18 شارع 233، دجلة المعادي، القاهرة',
      customerPhone: '01011223344',
      notes: 'توصيل سريع من فضلكم',
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'PAID',
      orderStatus: 'DELIVERED',
      assignedDeliveryPerson: deliveryUser._id,
    },
    { upsert: true, new: true }
  );

  await Review.findOneAndUpdate(
    { order: deliveredOrder._id },
    {
      customer: customerUser._id,
      store: bakeryStore._id,
      order: deliveredOrder._id,
      rating: 5,
      comment: 'منتجات ممتازة وسعر أقل من النص! فكرة ZAYDA رائعة لتقليل الهدر في كل الفئات.',
    },
    { upsert: true, new: true }
  );

  await Order.findOneAndUpdate(
    { orderNumber: 'ZYD-DEMO-1002' },
    {
      orderNumber: 'ZYD-DEMO-1002',
      idempotencyKey: 'seed-demo-order-1002',
      customer: customerUser._id,
      store: beautyStore._id,
      items: [
        {
          product: skincareBundle._id,
          productNameSnapshot: skincareBundle.name,
          unitPriceSnapshot: skincareBundle.discountedPrice,
          originalPriceSnapshot: skincareBundle.originalPrice,
          quantity: 1,
          subtotal: 310,
        },
      ],
      subtotal: 310,
      deliveryFee: 25,
      discount: 370,
      totalAmount: 335,
      financials: {
        grossOrderValue: 310,
        commissionPercent: 15,
        platformCommission: 46.5,
        merchantNetEarnings: 263.5,
        deliveryFee: 25,
        courierCost: 15,
        platformContributionMargin: 56.5,
      },
      deliveryMethod: 'DELIVERY',
      deliveryAddress: '25 شارع مكرم عبيد، مدينة نصر، القاهرة',
      customerPhone: '01011223344',
      notes: 'الاتصال عند الوصول',
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'PENDING',
      orderStatus: 'READY_FOR_PICKUP',
      assignedDeliveryPerson: deliveryUser._id,
    },
    { upsert: true, new: true }
  );

  await Order.findOneAndUpdate(
    { orderNumber: 'ZYD-DEMO-1003' },
    {
      orderNumber: 'ZYD-DEMO-1003',
      idempotencyKey: 'seed-demo-order-1003',
      customer: customerUser._id,
      store: flowersStore._id,
      items: [
        {
          product: flowersBouquet._id,
          productNameSnapshot: flowersBouquet.name,
          unitPriceSnapshot: flowersBouquet.discountedPrice,
          originalPriceSnapshot: flowersBouquet.originalPrice,
          quantity: 1,
          subtotal: 155,
        },
      ],
      subtotal: 155,
      deliveryFee: 0,
      discount: 195,
      totalAmount: 155,
      financials: {
        grossOrderValue: 155,
        commissionPercent: 15,
        platformCommission: 23.25,
        merchantNetEarnings: 131.75,
        deliveryFee: 0,
        courierCost: 0,
        platformContributionMargin: 23.25,
      },
      deliveryMethod: 'PICKUP',
      deliveryAddress: flowersStore.address,
      customerPhone: '01011223344',
      notes: 'استلام من الفرع الساعة 9 مساءً',
      paymentMethod: 'CASH_ON_PICKUP',
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING',
      assignedDeliveryPerson: null,
    },
    { upsert: true, new: true }
  );

  await Order.findOneAndUpdate(
    { orderNumber: 'ZYD-DEMO-1004' },
    {
      orderNumber: 'ZYD-DEMO-1004',
      idempotencyKey: 'seed-demo-order-1004',
      customer: customerUser._id,
      store: mansouraStore._id,
      items: [
        {
          product: kosharyProduct._id,
          productNameSnapshot: kosharyProduct.name,
          unitPriceSnapshot: kosharyProduct.discountedPrice,
          originalPriceSnapshot: kosharyProduct.originalPrice,
          quantity: 2,
          subtotal: 110,
        },
      ],
      subtotal: 110,
      deliveryFee: 25,
      discount: 130,
      totalAmount: 135,
      financials: {
        grossOrderValue: 110,
        commissionPercent: 15,
        platformCommission: 16.5,
        merchantNetEarnings: 93.5,
        deliveryFee: 25,
        courierCost: 15,
        platformContributionMargin: 26.5,
      },
      deliveryMethod: 'DELIVERY',
      deliveryAddress: 'شارع قناة السويس، برج النور، المنصورة',
      customerPhone: '01011223344',
      notes: 'طلب أكل سريع — يرجى الاتصال عند البوابة',
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'PENDING',
      orderStatus: 'OUT_FOR_DELIVERY',
      assignedDeliveryPerson: deliveryUser._id,
    },
    { upsert: true, new: true }
  );

  return {
    admin: adminUser.email,
    customer: customerUser.email,
    delivery: deliveryUser.email,
    storesCount: 6,
    pendingApplications: 1,
    productsCount: savedProducts.length,
    demoOrdersCount: 4,
  };
}
