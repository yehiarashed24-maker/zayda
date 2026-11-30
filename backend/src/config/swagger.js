export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'ZAYDA Marketplace API',
    version: '1.0.0',
    description:
      'REST API for ZAYDA — More Food, Less Waste. Surplus food & near-expiry product marketplace with Google Auth, RBAC, atomic inventory orders, Cloudinary uploads, and Gemini AI tool-calling.',
  },
  servers: [{ url: '/api', description: 'API Base Path' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health': {
      get: { summary: 'API Health Check', responses: { 200: { description: 'Healthy' } } },
    },
    '/auth/google': {
      post: {
        summary: 'Verify Google ID token and issue ZAYDA JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['idToken'],
                properties: { idToken: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Authenticated user & JWT' } },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Get authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'User profile & optional store' } },
      },
      patch: {
        summary: 'Update safe profile fields (name, phone)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Updated profile' } },
      },
    },
    '/products': {
      get: {
        summary: 'Search & filter active, non-expired products with pagination',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          {
            name: 'productType',
            in: 'query',
            schema: { type: 'string', enum: ['END_OF_DAY_SURPLUS', 'NEAR_EXPIRY'] },
          },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'minDiscount', in: 'query', schema: { type: 'number' } },
          { name: 'city', in: 'query', schema: { type: 'string' } },
          { name: 'sort', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Paginated product list' } },
      },
    },
    '/products/featured': {
      get: { summary: 'Get featured discounted offers', responses: { 200: { description: 'OK' } } },
    },
    '/products/surplus': {
      get: { summary: 'Get END_OF_DAY_SURPLUS offers', responses: { 200: { description: 'OK' } } },
    },
    '/products/near-expiry': {
      get: { summary: 'Get NEAR_EXPIRY offers', responses: { 200: { description: 'OK' } } },
    },
    '/products/{id}': {
      get: { summary: 'Get product details', responses: { 200: { description: 'Product details' } } },
    },
    '/stores': {
      get: { summary: 'List approved active stores', responses: { 200: { description: 'OK' } } },
    },
    '/stores/{id}': {
      get: { summary: 'Get store details and reviews', responses: { 200: { description: 'OK' } } },
    },
    '/stores/{id}/products': {
      get: { summary: 'Get available products for a store', responses: { 200: { description: 'OK' } } },
    },
    '/orders': {
      post: {
        summary: 'Place a single-merchant order with atomic inventory reservation',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Order created' } },
      },
    },
    '/orders/my': {
      get: {
        summary: 'List authenticated customer orders',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Customer orders' } },
      },
    },
    '/merchant/application': {
      post: {
        summary: 'Submit a merchant store application for admin review',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Pending approval' } },
      },
    },
    '/merchant/dashboard': {
      get: {
        summary: 'Get approved merchant sales, earnings & inventory stats',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Dashboard stats' } },
      },
    },
    '/merchant/products': {
      get: { summary: 'List own store products', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
      post: { summary: 'Create product for own approved store', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/merchant/orders': {
      get: { summary: 'List incoming orders for own store', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/admin/stats': {
      get: { summary: 'Platform-wide stats and revenue breakdown', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/admin/merchants/applications': {
      get: { summary: 'List merchant applications', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/delivery/orders': {
      get: { summary: 'List orders assigned to authenticated delivery user', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/reviews': {
      post: { summary: 'Submit review for a DELIVERED order', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/uploads/image': {
      post: { summary: 'Upload validated image to Cloudinary', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Uploaded URL' } } },
    },
    '/feedback': {
      post: { summary: 'Submit landing page feedback', responses: { 201: { description: 'Saved' } } },
    },
    '/ai/chat': {
      post: { summary: 'Chat with ZAYDA AI backed by controlled DB tools', responses: { 200: { description: 'AI reply' } } },
    },
  },
};
