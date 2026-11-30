export const STORE_CATEGORY_LABELS = {
  bakery: { ar: 'مخبوزات وحلويات', en: 'Bakery & Pastry' },
  restaurant: { ar: 'مطعم ووجبات', en: 'Restaurant & Meals' },
  cafe: { ar: 'كافيه ومشروبات', en: 'Cafe & Beverages' },
  supermarket: { ar: 'سوبر ماركت', en: 'Supermarket' },
  grocery: { ar: 'بقالة ومنتجات طازجة', en: 'Grocery & Produce' },
  personal_care: { ar: 'العناية الشخصية', en: 'Personal Care' },
  beauty: { ar: 'منتجات التجميل', en: 'Beauty' },
  skincare: { ar: 'العناية بالبشرة', en: 'Skincare' },
  haircare: { ar: 'العناية بالشعر', en: 'Haircare' },
  pet_care: { ar: 'العناية بالحيوانات الأليفة', en: 'Pet Care' },
  flowers_plants: { ar: 'الزهور والنباتات', en: 'Flowers & Plants' },
  nutrition_supplements: { ar: 'التغذية والمكملات الغذائية', en: 'Nutrition & Supplements' },
};

export const translations = {
  ar: {
    brandName: 'ZAYDA',
    tagline: 'ZAYDA – More Value, Less Waste.',
    taglineShort: 'More Value, Less Waste.',
    switchLangLabel: 'EN',
    switchLangAria: 'Switch language to English',
    hero: {
      lines: ['قيمة أكثر،', 'هدر أقل'],
      description:
        'منصة لبيع المنتجات الفائضة أو القريبة من انتهاء الصلاحية بأسعار مخفضة عبر فئات الطعام، العناية الشخصية، التجميل، البشرة والشعر، مستلزمات الحيوانات الأليفة، الزهور، والمكملات.',
      cta: 'شاركنا رأيك',
      imageAlt: 'منتجات ZAYDA المخفضة لتقليل الهدر في الطعام ومنتجات العناية والحياة اليومية',
    },
    highlights: {
      titleLines: ['مميزات', 'المنصة'],
      cards: [
        {
          image: '/assets/service-merchants.jpg',
          alt: 'تاجر يدير عروض فائض المخزون والخصومات',
          title: 'تحكم كامل للتجار',
          description:
            'إضافة المنتجات وتحديد الكميات والأسعار والخصومات وتواريخ الصلاحية ومواعيد الاستلام بسهولة.',
        },
        {
          image: '/assets/service-delivery.jpg',
          alt: 'تسليم الطلبات وتوصيلها إلى منزل العميل',
          title: 'تصفح، حجز، وتوصيل',
          description:
            'تصفح العروض عبر 8 فئات، احجز طلبك، واستلمه من المتجر أو اطلب توصيله.',
        },
        {
          image: '/assets/service-savings.jpg',
          alt: 'منتجات أصلية وموثوقة بأسعار مخفضة',
          title: 'توفير يومي وتقليل الهدر',
          description:
            'أسعار مخفضة للمتسوقين وتقليل الخسائر للتجار بدلاً من إهدار المنتجات.',
        },
      ],
    },
    feedback: {
      titleLines: ['شاركنا', 'تجربتك'],
      subtitle:
        'ملاحظاتك تساعدنا على تطوير تجربة التسوق والتوصيل وإضافة المزيد من المتاجر والفئات التي تهمك.',
      imageAlt: 'صندوق ZAYDA لمنتجات مخفضة بجودة عالية',
      formTitle: 'شاركنا رأيك',
      ratingQuestion: 'ما مدى رضاك عن تجربتك العامة مع ZAYDA؟',
      starLabels: ['نجمة واحدة', 'نجمتان', '3 نجوم', '4 نجوم', '5 نجوم'],
      processQuestion: 'كيف تقيم عملية الحجز والتوصيل؟',
      processOptions: [
        { value: 'excellent', label: 'ممتاز' },
        { value: 'good', label: 'جيد' },
        { value: 'fair', label: 'مقبول' },
        { value: 'poor', label: 'ضعيف' },
      ],
      improvementQuestion: 'ما الفئات أو التحسينات التي ترغب في رؤيتها؟',
      improvementPlaceholder: 'اكتب اقتراحك هنا...',
      submit: 'إرسال',
      submitting: 'جاري الإرسال...',
      validationError: 'من فضلك اختر تقييمًا أو اكتب ملاحظتك أولًا.',
      submitSuccess: 'تم استلام تقييمك',
      submitError: 'حدث خطأ أثناء إرسال التقييم. حاول مرة أخرى.',
      disclaimer: 'ZAYDA – More Value, Less Waste.',
    },
    closing: {
      titleLines: ['شكراً لمساهمتك', 'في تقليل الهدر'],
      subtext:
        'كل طلب يتيح شراء منتجات فائضة أو قريبة من الصلاحية بسعر مناسب وتقليل الهدر لدى المتاجر.',
      categories: 'طعام · عناية شخصية · تجميل · بشرة وشعر · حيوانات أليفة · زهور · مكملات',
      phoneLabel: 'الهاتف:',
      emailLabel: 'البريد:',
      socialLabel: 'التواصل:',
      bannerAlt: 'تجهيز منتجات ZAYDA الصديقة للبيئة',
    },
    footer: {
      terms: 'الشروط والدعم',
      privacy: 'سياسة الخصوصية',
      closeLabel: 'إغلاق',
      modals: {
        terms: {
          title: 'الشروط والدعم · ZAYDA',
          body: 'منصة ZAYDA تربط التجار بالعملاء لبيع المنتجات الفائضة عن المخزون أو القريبة من انتهاء صلاحيتها (مع بقائها صالحة وآمنة تماماً) بأسعار مخفضة عبر فئات الطعام، العناية الشخصية، التجميل، البشرة، الشعر، الحيوانات الأليفة، الزهور، والمكملات. للدعم الفوري استخدم مساعد ZAYDA AI أو تواصل عبر hello@zayda.app.',
        },
        privacy: {
          title: 'سياسة الخصوصية · ZAYDA',
          body: 'نحترم خصوصيتك في ZAYDA. تُستخدم الملاحظات والتقييمات المرسلة عبر هذه الصفحة فقط لتحسين جودة الخدمة وتجربة الطلب والحجز والتوصيل دون مشاركة بياناتك مع أي أطراف خارجية.',
        },
      },
    },
  },
  en: {
    brandName: 'ZAYDA',
    tagline: 'ZAYDA – More Value, Less Waste.',
    taglineShort: 'More Value, Less Waste.',
    switchLangLabel: 'عربي',
    switchLangAria: 'التبديل إلى اللغة العربية',
    hero: {
      lines: ['More Value,', 'Less Waste'],
      description:
        'Marketplace for overstock and near-expiry essentials at lower prices across food, personal care, beauty, skincare, haircare, pet care, plants, and supplements.',
      cta: 'Share your feedback',
      imageAlt: 'ZAYDA discounted surplus and near-expiry everyday essentials',
    },
    highlights: {
      titleLines: ['Platform', 'highlights'],
      cards: [
        {
          image: '/assets/service-merchants.jpg',
          alt: 'Merchant managing overstock offers and discounts',
          title: 'Full merchant control',
          description:
            'List products and set quantities, prices, discounts, and expiry or pickup windows.',
        },
        {
          image: '/assets/service-delivery.jpg',
          alt: 'Order handoff and home delivery',
          title: 'Browse, reserve & deliver',
          description:
            'Discover offers across 8+ categories, reserve in seconds, and choose pickup or home delivery.',
        },
        {
          image: '/assets/service-savings.jpg',
          alt: 'Discounted quality products for everyday savings',
          title: 'Less waste, lower prices',
          description:
            'Lower daily prices for shoppers while helping stores sell surplus inventory.',
        },
      ],
    },
    feedback: {
      titleLines: ['Tell us about', 'your experience'],
      subtitle:
        'Your feedback helps us improve store selection and delivery across categories.',
      imageAlt: 'ZAYDA rescued products box',
      formTitle: 'Share your thoughts',
      ratingQuestion: 'How satisfied were you with your overall ZAYDA experience?',
      starLabels: ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'],
      processQuestion: 'How would you rate the reservation & delivery process?',
      processOptions: [
        { value: 'excellent', label: 'Excellent' },
        { value: 'good', label: 'Good' },
        { value: 'fair', label: 'Fair' },
        { value: 'poor', label: 'Poor' },
      ],
      improvementQuestion: 'What categories or improvements would you like next?',
      improvementPlaceholder: 'Write your suggestion here...',
      submit: 'Submit',
      submitting: 'Submitting...',
      validationError: 'Please select a rating or write a comment first.',
      submitSuccess: 'Feedback received',
      submitError: 'Something went wrong while submitting. Please try again.',
      disclaimer: 'ZAYDA – More Value, Less Waste.',
    },
    closing: {
      titleLines: ['Thank you for', 'reducing waste'],
      subtext:
        'Every order connects shoppers with discounted surplus items from local stores.',
      categories: 'Food · Personal Care · Beauty · Skincare · Haircare · Pet Care · Flowers · Supplements',
      phoneLabel: 'Phone:',
      emailLabel: 'Email:',
      socialLabel: 'Social:',
      bannerAlt: 'Eco-friendly ZAYDA shopping bag',
    },
    footer: {
      terms: 'Terms & Support',
      privacy: 'Privacy Policy',
      closeLabel: 'Close',
      modals: {
        terms: {
          title: 'Terms & Support · ZAYDA',
          body: 'ZAYDA connects merchants and shoppers to rescue surplus and safe near-expiry items at discounted prices across Food, Personal Care, Beauty, Skincare, Haircare, Pet Care, Flowers & Plants, and Nutrition & Supplements. Use ZAYDA AI Support or contact hello@zayda.app.',
        },
        privacy: {
          title: 'Privacy Policy · ZAYDA',
          body: 'We respect your privacy at ZAYDA. Feedback submitted through this form is used solely to improve service quality, ordering, and delivery without sharing your data with third parties.',
        },
      },
    },
  },
};
