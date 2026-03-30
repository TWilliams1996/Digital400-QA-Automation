# 🔄 CURL to Framework Conversion Guide

## Quick Reference: Converting CURL commands to reusable test code

---

## Example 1: Simple POST Request

### CURL Command:
```bash
curl -X POST https://api.example.com/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"username":"user@example.com","password":"pass123"}'
```

### Convert to Framework:

**Step 1:** Add to `src/config/services.ts`:
```typescript
AUTH: {
  baseURL: 'https://api.example.com',
  endpoints: {
    SIGNIN: '/auth/signin'
  }
}
```

**Step 2:** Add to `src/services/apiServices.ts`:
```typescript
export class AuthService extends BaseApiService {
  constructor() {
    super(SERVICES.AUTH.baseURL);
  }

  async signin(username: string, password: string) {
    return await this.post(SERVICES.AUTH.endpoints.SIGNIN, {
      username,
      password
    });
  }
}
```

**Step 3:** Use in test:
```typescript
const authService = new AuthService();
await authService.init();
const response = await authService.signin('user@example.com', 'pass123');
await authService.dispose();
```

---

## Example 2: GET with Query Parameters

### CURL Command:
```bash
curl -X GET "https://api.example.com/products?category=electronics&page=1&limit=20" \
  -H "Authorization: Bearer token123"
```

### Convert to Framework:

**Add to services:**
```typescript
PRODUCT: {
  baseURL: 'https://api.example.com',
  endpoints: {
    LIST_PRODUCTS: '/products'
  }
}
```

**Add service method:**
```typescript
export class ProductService extends BaseApiService {
  constructor(authToken?: string) {
    const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
    super(SERVICES.PRODUCT.baseURL, headers);
  }

  async listProducts(filters?: {
    category?: string;
    page?: number;
    limit?: number;
  }) {
    let endpoint = SERVICES.PRODUCT.endpoints.LIST_PRODUCTS;
    
    if (filters) {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      endpoint = `${endpoint}?${params.toString()}`;
    }
    
    return await this.get(endpoint);
  }
}
```

**Use in test:**
```typescript
const productService = new ProductService('token123');
await productService.init();
const response = await productService.listProducts({
  category: 'electronics',
  page: 1,
  limit: 20
});
```

---

## Example 3: PUT with Path Parameters

### CURL Command:
```bash
curl -X PUT https://api.example.com/cart/items/item-123 \
  -H "Authorization: Bearer token123" \
  -H "Content-Type: application/json" \
  -d '{"quantity":5}'
```

### Convert to Framework:

**Service method:**
```typescript
async updateItem(itemId: string, quantity: number) {
  return await this.put(
    SERVICES.CART.endpoints.UPDATE_ITEM,
    { quantity },
    { itemId }  // Path parameters
  );
}
```

**Use in test:**
```typescript
const cartService = new CartService('token123');
await cartService.init();
const response = await cartService.updateItem('item-123', 5);
```

---

## Example 4: DELETE Request

### CURL Command:
```bash
curl -X DELETE https://api.example.com/cart/items/item-123 \
  -H "Authorization: Bearer token123"
```

### Convert to Framework:

**Service method:**
```typescript
async removeItem(itemId: string) {
  return await this.delete(SERVICES.CART.endpoints.REMOVE_ITEM, { itemId });
}
```

**Use in test:**
```typescript
await cartService.removeItem('item-123');
```

---

## Example 5: Custom Headers

### CURL Command:
```bash
curl -X POST https://api.example.com/orders \
  -H "Authorization: Bearer token123" \
  -H "X-API-Version: v2" \
  -H "X-Request-ID: req-12345" \
  -d '{"items":[{"id":"prod-1","qty":2}]}'
```

### Convert to Framework:

**Create service with custom headers:**
```typescript
export class OrderService extends BaseApiService {
  constructor(authToken?: string, customHeaders?: Record<string, string>) {
    const headers = {
      ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
      'X-API-Version': 'v2',
      ...customHeaders
    };
    super(SERVICES.ORDER.baseURL, headers);
  }

  async createOrder(items: Array<{id: string; qty: number}>, requestId?: string) {
    if (requestId) {
      this.defaultHeaders['X-Request-ID'] = requestId;
      await this.init();
    }
    
    return await this.post(SERVICES.ORDER.endpoints.CREATE_ORDER, { items });
  }
}
```

**Use in test:**
```typescript
const orderService = new OrderService('token123', { 'X-Request-ID': 'req-12345' });
await orderService.init();
const response = await orderService.createOrder([
  { id: 'prod-1', qty: 2 }
]);
```

---

## Example 6: Form Data

### CURL Command:
```bash
curl -X POST https://api.example.com/upload \
  -H "Authorization: Bearer token123" \
  -F "file=@document.pdf" \
  -F "description=My document"
```

### Convert to Framework:

**Service method:**
```typescript
import { readFileSync } from 'fs';

async uploadFile(filePath: string, description: string) {
  // For file uploads, use Playwright's native file support
  if (!this.context) await this.init();
  
  const fileBuffer = readFileSync(filePath);
  
  return await this.context!.post('/upload', {
    multipart: {
      file: {
        name: 'document.pdf',
        mimeType: 'application/pdf',
        buffer: fileBuffer
      },
      description: description
    }
  });
}
```

---

## Example 7: External API Integration (e.g., Stripe)

### CURL Command:
```bash
curl https://api.stripe.com/v1/charges \
  -u sk_test_key: \
  -d amount=2000 \
  -d currency=usd \
  -d source=tok_visa
```

### Convert to Framework:

**Add to services.ts:**
```typescript
STRIPE: {
  baseURL: 'https://api.stripe.com/v1',
  endpoints: {
    CREATE_CHARGE: '/charges'
  }
}
```

**Create service:**
```typescript
export class StripeService extends BaseApiService {
  constructor() {
    super(SERVICES.STRIPE.baseURL);
  }

  async init(): Promise<void> {
    // Stripe uses Basic Auth with API key as username
    const apiKey = process.env.STRIPE_API_KEY || '';
    const auth = Buffer.from(`${apiKey}:`).toString('base64');
    
    this.defaultHeaders['Authorization'] = `Basic ${auth}`;
    await super.init();
  }

  async createCharge(amount: number, currency: string, source: string) {
    // Stripe expects form-urlencoded data
    if (!this.context) await this.init();
    
    return await this.context!.post(SERVICES.STRIPE.endpoints.CREATE_CHARGE, {
      form: {
        amount: amount.toString(),
        currency: currency,
        source: source
      }
    });
  }
}
```

**Use in test:**
```typescript
const stripeService = new StripeService();
await stripeService.init();
const response = await stripeService.createCharge(2000, 'usd', 'tok_visa');
```

---

## Example 8: Complex JSON Payload

### CURL Command:
```bash
curl -X POST https://api.example.com/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "id": "cust-123",
      "email": "user@example.com"
    },
    "items": [
      {"productId": "prod-1", "quantity": 2},
      {"productId": "prod-2", "quantity": 1}
    ],
    "shipping": {
      "address": "123 Main St",
      "city": "NYC",
      "zip": "10001"
    },
    "payment": {
      "method": "card",
      "token": "tok_123"
    }
  }'
```

### Convert to Framework:

**Define TypeScript interfaces:**
```typescript
interface OrderPayload {
  customer: {
    id: string;
    email: string;
  };
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  shipping: {
    address: string;
    city: string;
    zip: string;
  };
  payment: {
    method: string;
    token: string;
  };
}
```

**Service method:**
```typescript
async createOrder(orderData: OrderPayload) {
  return await this.post(SERVICES.ORDER.endpoints.CREATE_ORDER, orderData);
}
```

**Use in test:**
```typescript
const response = await orderService.createOrder({
  customer: {
    id: 'cust-123',
    email: 'user@example.com'
  },
  items: [
    { productId: 'prod-1', quantity: 2 },
    { productId: 'prod-2', quantity: 1 }
  ],
  shipping: {
    address: '123 Main St',
    city: 'NYC',
    zip: '10001'
  },
  payment: {
    method: 'card',
    token: 'tok_123'
  }
});
```

---

## 🎯 Quick Conversion Checklist

- [ ] Extract base URL → Add to `services.ts`
- [ ] Extract endpoint path → Add to `services.ts` endpoints
- [ ] Extract headers → Add to service constructor
- [ ] Extract request body → Create service method parameter
- [ ] Extract authentication → Handle in service constructor or `init()`
- [ ] Extract path parameters → Use `buildEndpoint()` helper
- [ ] Create test data → Add to `testData.ts`
- [ ] Write test → Use service methods

---

## 💡 Pro Tips

1. **Group related endpoints** in the same service
2. **Use TypeScript interfaces** for complex payloads
3. **Store credentials** in `.env`, never hardcode
4. **Create helper methods** for common operations
5. **Add validation** in test expectations
6. **Use beforeEach/afterEach** for setup/teardown
7. **Log responses** during debugging with `console.log(await response.json())`
