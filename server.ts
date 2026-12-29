import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import {
  CATEGORIES,
  SEED_INQUIRIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  getCategoryLabel,
} from './src/shared/catalog';
import { calculateCartTotals } from './src/utils/commerce';
import type {
  CancellationRequest,
  CartItem,
  CategorySlug,
  Complaint,
  CustomerProfile,
  Inquiry,
  NewsletterSubscription,
  Order,
  OrderStatus,
  Product,
  Review,
} from './src/shared/types';

dotenv.config();

interface StoreData {
  products: Product[];
  reviews: Review[];
  orders: Order[];
  inquiries: Inquiry[];
  newsletter: NewsletterSubscription[];
  cancellations: CancellationRequest[];
  complaints: Complaint[];
  customers: CustomerProfile[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

function createInitialStore(): StoreData {
  return {
    products: structuredClone(SEED_PRODUCTS),
    reviews: structuredClone(SEED_REVIEWS),
    orders: [
      {
        id: 'ord-seed-1041',
        orderNumber: 'VE-1041',
        customerName: 'Charlotte Davies',
        email: 'charlotte.davies@example.co.uk',
        phone: '+44 20 7946 0182',
        address: '24 Kensington Church Street',
        city: 'London',
        postcode: 'W8 4EP',
        country: 'United Kingdom',
        items: [
          {
            productId: 'prod-hc-002',
            slug: 'shampoo-nutra-cleanse-300ml',
            name: 'Shampoo Nutra Cleanse',
            size: '300mL e 10.14 US FL. OZ',
            categoryLabel: 'Hair Care',
            price: 24,
            originalPrice: 28,
            quantity: 1,
            image: SEED_PRODUCTS[1].image,
            vesselType: 'pump',
            vesselTint: SEED_PRODUCTS[1].vesselTint,
          },
          {
            productId: 'prod-bw-003',
            slug: 'bathing-salt-240g',
            name: 'Bathing Salt',
            size: '240G e NET WT 8.46 OZ',
            categoryLabel: 'Body & Wellness',
            price: 18,
            originalPrice: 22,
            quantity: 1,
            image: SEED_PRODUCTS[10].image,
            vesselType: 'jar',
            vesselTint: SEED_PRODUCTS[10].vesselTint,
          },
        ],
        subtotal: 42,
        discountSavings: 8,
        shippingCost: 0,
        vatIncluded: 7,
        total: 42,
        paymentMethod: 'Card (Demo Checkout)',
        status: 'dispatched',
        createdAt: '2026-12-16T10:15:00.000Z',
      },
    ],
    inquiries: structuredClone(SEED_INQUIRIES),
    newsletter: [],
    cancellations: [],
    complaints: [],
    customers: [
      {
        id: 'cust-seed-1',
        name: 'Charlotte Davies',
        email: 'charlotte.davies@example.co.uk',
        phone: '+44 20 7946 0182',
        address: '24 Kensington Church Street',
        city: 'London',
        postcode: 'W8 4EP',
        createdAt: '2026-12-01T09:00:00.000Z',
      },
    ],
  };
}

function loadStore(): StoreData {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as StoreData;
      if (Array.isArray(parsed.products) && parsed.products.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to read store.json, initializing seed store:', err);
  }
  const fresh = createInitialStore();
  saveStore(fresh);
  return fresh;
}

function saveStore(data: StoreData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_FILE);
}

const store: StoreData = loadStore();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const ADMIN_ACCESS_CODE = (process.env.ADMIN_ACCESS_CODE || '4321').trim();
  const adminSessions = new Set<string>();

  const requireAdmin: express.RequestHandler = (req, res, next) => {
    const token = String(req.header('x-admin-token') || '').trim();
    if (!token || !adminSessions.has(token)) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    next();
  };

  app.post('/api/admin/login', (req, res) => {
    const code = String(req.body?.code || '').trim();
    if (!code || code !== ADMIN_ACCESS_CODE) {
      res.status(401).json({ error: 'Invalid admin access code.' });
      return;
    }
    const token = crypto.randomBytes(24).toString('hex');
    adminSessions.add(token);
    res.json({ authenticated: true, token });
  });

  app.get('/api/admin/session', (req, res) => {
    const token = String(req.header('x-admin-token') || '').trim();
    res.json({ authenticated: Boolean(token && adminSessions.has(token)) });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = String(req.header('x-admin-token') || '').trim();
    if (token) adminSessions.delete(token);
    res.json({ authenticated: false });
  });

  // Categories
  app.get('/api/categories', (_req, res) => {
    const counts: Record<CategorySlug, number> = {
      'hair-care': 0,
      'face-care': 0,
      'body-wellness': 0,
    };
    for (const product of store.products) {
      counts[product.category] = (counts[product.category] || 0) + 1;
    }
    const enriched = CATEGORIES.map((cat) => ({
      ...cat,
      count: counts[cat.slug] ?? 0,
    }));
    res.json({ categories: enriched });
  });

  // Products CRUD
  app.get('/api/products', (req, res) => {
    const category = String(req.query.category || 'all');
    const q = String(req.query.q || '').trim().toLowerCase();
    let list = [...store.products];
    if (category && category !== 'all') {
      list = list.filter((p) => p.category === category);
    }
    if (q) {
      list = list.filter((p) =>
        [p.name, p.shortDescription, p.categoryLabel, p.sku, ...p.keyBotanicals]
          .join(' ')
          .toLowerCase()
          .includes(q),
      );
    }
    res.json({ products: list });
  });

  app.get('/api/products/:slug', (req, res) => {
    const product = store.products.find(
      (p) => p.slug === req.params.slug || p.id === req.params.slug,
    );
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const reviews = store.reviews.filter((r) => r.productId === product.id);
    const related = store.products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 3);
    res.json({ product, reviews, related });
  });

  app.post('/api/products', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const name = String(body.name || '').trim();
    const category = String(body.category || 'hair-care') as CategorySlug;
    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice ?? price);
    if (!name || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Valid product name and positive price are required.' });
      return;
    }
    if (!['hair-care', 'face-care', 'body-wellness'].includes(category)) {
      res.status(400).json({ error: 'Invalid category.' });
      return;
    }
    const id = `prod-${crypto.randomBytes(4).toString('hex')}`;
    const baseSlug = slugify(name);
    const slug = store.products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${id.slice(-4)}`
      : baseSlug;
    const categoryImage =
      CATEGORIES.find((c) => c.slug === category)?.image || SEED_PRODUCTS[0].image;

    const newProduct: Product = {
      id,
      slug,
      sku: String(body.sku || `VE-${category.slice(0, 2).toUpperCase()}-${store.products.length + 1}`),
      ritualNumber: `${getCategoryLabel(category)} Ritual No. ${String(store.products.length + 1).padStart(3, '0')}`,
      name,
      category,
      categoryLabel: getCategoryLabel(category),
      shortDescription: String(body.shortDescription || 'Alkaline botanical formulation calibrated to pH 7.4–7.8.').trim(),
      fullDescription: String(body.fullDescription || body.shortDescription || 'Small-batch botanical formulation crafted for physiological equilibrium.').trim(),
      price: Math.round(price * 100) / 100,
      originalPrice: Math.max(price, Math.round(originalPrice * 100) / 100),
      size: String(body.size || '300mL e 10.14 US FL. OZ').trim(),
      label: String(body.label || 'New Formulation').trim(),
      targetConcern: String(body.targetConcern || 'Daily Equilibrium').trim(),
      formulaType: String(body.formulaType || 'Physiological Alkaline pH 7.4–7.8').trim(),
      keyBotanicals: Array.isArray(body.keyBotanicals)
        ? body.keyBotanicals.map((s: unknown) => String(s).trim()).filter(Boolean)
        : String(body.keyBotanicals || 'Botanical Extract')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      inci: String(body.inci || 'Aqua (Water), Botanical Extract Blend, Glycerin.').trim(),
      directions: String(body.directions || 'Use daily as part of your morning or evening ritual.').trim(),
      ritualSteps: SEED_PRODUCTS[0].ritualSteps,
      benefits: ['Buffered to alkaline pH 7.4–7.8.', '100% vegan and cruelty-free.'],
      caution: SEED_PRODUCTS[0].caution,
      originNote: SEED_PRODUCTS[0].originNote,
      phRange: 'pH 7.4–7.8',
      stock: Math.max(0, Number.isFinite(Number(body.stock)) ? Math.floor(Number(body.stock)) : 25),
      rating: 5.0,
      reviewCount: 0,
      featured: Boolean(body.featured),
      image: String(body.image || categoryImage),
      vesselType: (['pump', 'dropper', 'jar'].includes(body.vesselType) ? body.vesselType : 'pump'),
      vesselTint: '#361c5c',
      liquidTint: '#6c48a1',
      accentHex: '#b69fdc',
    };

    store.products.unshift(newProduct);
    saveStore(store);
    res.status(201).json({ product: newProduct });
  });

  app.put('/api/products/:id', requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id || p.slug === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const existing = store.products[idx];
    const body = req.body ?? {};
    const price = body.price !== undefined ? Number(body.price) : existing.price;
    const originalPrice =
      body.originalPrice !== undefined ? Number(body.originalPrice) : existing.originalPrice;
    const stock = body.stock !== undefined ? Number(body.stock) : existing.stock;

    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Price must be a positive number.' });
      return;
    }

    const updated: Product = {
      ...existing,
      name: body.name !== undefined ? String(body.name).trim() || existing.name : existing.name,
      shortDescription:
        body.shortDescription !== undefined
          ? String(body.shortDescription).trim()
          : existing.shortDescription,
      label: body.label !== undefined ? String(body.label).trim() : existing.label,
      size: body.size !== undefined ? String(body.size).trim() : existing.size,
      price: Math.round(price * 100) / 100,
      originalPrice: Math.max(price, Math.round(originalPrice * 100) / 100),
      stock: Math.max(0, Math.floor(stock)),
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    };

    store.products[idx] = updated;
    saveStore(store);
    res.json({ product: updated });
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id || p.slug === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const [removed] = store.products.splice(idx, 1);
    saveStore(store);
    res.json({ deleted: removed.id });
  });

  // Reviews
  app.get('/api/reviews', (req, res) => {
    const productId = req.query.productId ? String(req.query.productId) : null;
    const list = productId
      ? store.reviews.filter((r) => r.productId === productId)
      : store.reviews;
    res.json({ reviews: list });
  });

  app.post('/api/reviews', (req, res) => {
    const body = req.body ?? {};
    const product = store.products.find((p) => p.id === body.productId);
    const author = String(body.author || '').trim();
    const title = String(body.title || '').trim();
    const comment = String(body.comment || '').trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));

    if (!product || !author || !comment) {
      res.status(400).json({ error: 'Product, author name, and review comment are required.' });
      return;
    }

    const review: Review = {
      id: `rev-${crypto.randomBytes(4).toString('hex')}`,
      productId: product.id,
      productName: product.name,
      author,
      location: String(body.location || 'United Kingdom').trim(),
      rating,
      title: title || 'Verified Ritual Experience',
      comment,
      verified: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    store.reviews.unshift(review);
    product.reviewCount += 1;
    const prodReviews = store.reviews.filter((r) => r.productId === product.id);
    product.rating =
      Math.round(
        (prodReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, prodReviews.length)) * 10,
      ) / 10;

    saveStore(store);
    res.status(201).json({ review });
  });

  app.delete('/api/reviews/:id', requireAdmin, (req, res) => {
    const idx = store.reviews.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }
    const [removed] = store.reviews.splice(idx, 1);
    saveStore(store);
    res.json({ deleted: removed.id });
  });

  // Orders
  app.get('/api/orders', requireAdmin, (_req, res) => {
    res.json({ orders: store.orders });
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body ?? {};
    const rawItems: Array<{ productId: string; quantity: number }> = Array.isArray(body.items)
      ? body.items
      : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    const customerName = String(body.customerName || '').trim();
    const email = String(body.email || '').trim();
    const address = String(body.address || '').trim();
    const city = String(body.city || '').trim();
    const postcode = String(body.postcode || '').trim();

    if (!customerName || !email || !address || !city || !postcode) {
      res.status(400).json({ error: 'Please complete all required shipping details.' });
      return;
    }

    // Reconcile pricing & stock server-side (never trust client totals)
    const verifiedItems: CartItem[] = [];
    for (const raw of rawItems) {
      const product = store.products.find((p) => p.id === raw.productId);
      if (!product) {
        res.status(400).json({ error: `Product not found: ${raw.productId}` });
        return;
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(raw.quantity || 1))));
      verifiedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        size: product.size,
        categoryLabel: product.categoryLabel,
        price: product.price,
        originalPrice: product.originalPrice,
        quantity: qty,
        image: product.image,
        vesselType: product.vesselType,
        vesselTint: product.vesselTint,
      });
      product.stock = Math.max(0, product.stock - qty);
    }

    const deliveryMethod = body.deliveryMethod === 'express' ? 'express' : 'standard';
    const voucherCode = typeof body.voucherCode === 'string' ? body.voucherCode.trim() : undefined;
    const totals = calculateCartTotals(verifiedItems, deliveryMethod, voucherCode);
    const seq = 1042 + store.orders.length;

    const order: Order = {
      id: `ord-${crypto.randomBytes(4).toString('hex')}`,
      orderNumber: `VE-${seq}`,
      customerName,
      email,
      phone: String(body.phone || '').trim(),
      address,
      city,
      postcode: postcode.toUpperCase(),
      country: String(body.country || 'United Kingdom').trim(),
      notes: String(body.notes || '').trim() || undefined,
      items: verifiedItems,
      subtotal: totals.subtotal,
      discountSavings: totals.discountSavings,
      voucherCode: totals.voucherCode,
      voucherDiscount: totals.voucherDiscount > 0 ? totals.voucherDiscount : undefined,
      shippingCost: totals.shippingCost,
      vatIncluded: totals.vatIncluded,
      total: totals.total,
      paymentMethod:
        body.paymentMethod === 'cod'
          ? 'Cash on Delivery (Demo)'
          : 'Card / Apple Pay (Demo)',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(order);
    saveStore(store);
    res.status(201).json({ order });
  });

  app.patch('/api/orders/:id', requireAdmin, (req, res) => {
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    const status = String(req.body?.status || '') as OrderStatus;
    if (!['pending', 'processing', 'dispatched', 'delivered', 'cancelled'].includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.status = status;
    saveStore(store);
    res.json({ order });
  });

  // Contact inquiries
  app.get('/api/inquiries', requireAdmin, (_req, res) => {
    res.json({ inquiries: store.inquiries });
  });

  app.post('/api/inquiries', (req, res) => {
    const body = req.body ?? {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || 'General Concierge Inquiry').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }

    const inquiry: Inquiry = {
      id: `inq-${crypto.randomBytes(4).toString('hex')}`,
      name,
      email,
      phone: String(body.phone || '').trim() || undefined,
      inquiryNature: String(body.inquiryNature || '').trim() || undefined,
      subject,
      message,
      status: 'new',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    store.inquiries.unshift(inquiry);
    saveStore(store);
    res.status(201).json({ inquiry });
  });

  app.patch('/api/inquiries/:id', requireAdmin, (req, res) => {
    const inquiry = store.inquiries.find((i) => i.id === req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    const status = String(req.body?.status || '');
    if (!['new', 'replied', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    inquiry.status = status as Inquiry['status'];
    saveStore(store);
    res.json({ inquiry });
  });

  // Newsletter
  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!store.newsletter.some((n) => n.email === email)) {
      store.newsletter.push({
        id: `sub-${crypto.randomBytes(4).toString('hex')}`,
        email,
        createdAt: new Date().toISOString(),
      });
      saveStore(store);
    }
    res.status(201).json({ subscribed: true, email });
  });

  // Pre-dispatch Order Cancellation Requests
  app.get('/api/cancellations', requireAdmin, (_req, res) => {
    res.json({ cancellations: store.cancellations || [] });
  });

  app.post('/api/cancellations', (req, res) => {
    const body = req.body ?? {};
    const orderNumber = String(body.orderNumber || '').trim().toUpperCase();
    const reason = String(body.reason || '').trim();
    if (!orderNumber || !reason) {
      res.status(400).json({ error: 'Order reference number and cancellation reason are required.' });
      return;
    }
    if (!Array.isArray(store.cancellations)) store.cancellations = [];

    const matchedOrder = store.orders.find(
      (o) => o.orderNumber.toUpperCase() === orderNumber || o.id === orderNumber,
    );
    let status: CancellationRequest['status'] = 'received';
    if (matchedOrder) {
      if (matchedOrder.status === 'pending' || matchedOrder.status === 'processing') {
        matchedOrder.status = 'cancelled';
        status = 'approved';
      } else if (matchedOrder.status === 'dispatched' || matchedOrder.status === 'delivered') {
        status = 'dispatched';
      }
    }

    const request: CancellationRequest = {
      id: `can-${crypto.randomBytes(4).toString('hex')}`,
      orderNumber,
      reason,
      email: String(body.email || '').trim() || undefined,
      status,
      createdAt: new Date().toISOString(),
    };
    store.cancellations.unshift(request);
    saveStore(store);
    res.status(201).json({ cancellation: request });
  });

  // Formal Customer Complaints
  app.get('/api/complaints', requireAdmin, (_req, res) => {
    res.json({ complaints: store.complaints || [] });
  });

  app.patch('/api/complaints/:id', requireAdmin, (req, res) => {
    const complaint = (store.complaints || []).find((c) => c.id === req.params.id);
    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }
    const status = String(req.body?.status || '');
    if (!['acknowledged', 'investigating', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid complaint status.' });
      return;
    }
    complaint.status = status as Complaint['status'];
    saveStore(store);
    res.json({ complaint });
  });

  app.post('/api/complaints', (req, res) => {
    const body = req.body ?? {};
    const subject = String(body.subject || '').trim();
    const description = String(body.description || '').trim();
    if (!subject || !description) {
      res.status(400).json({ error: 'Complaint subject and description are required.' });
      return;
    }
    if (!Array.isArray(store.complaints)) store.complaints = [];
    const complaint: Complaint = {
      id: `cmp-${crypto.randomBytes(4).toString('hex')}`,
      subject,
      orderNumber: String(body.orderNumber || '').trim() || undefined,
      description,
      email: String(body.email || '').trim() || undefined,
      status: 'acknowledged',
      createdAt: new Date().toISOString(),
    };
    store.complaints.unshift(complaint);
    saveStore(store);
    res.status(201).json({ complaint });
  });

  // Customer Account (Sign in / Register & Order History)
  app.post('/api/account/auth', (req, res) => {
    const body = req.body ?? {};
    const email = String(body.email || '').trim().toLowerCase();
    const name = String(body.name || '').trim();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!Array.isArray(store.customers)) store.customers = [];
    let customer = store.customers.find((c) => c.email.toLowerCase() === email);
    if (!customer) {
      customer = {
        id: `cust-${crypto.randomBytes(4).toString('hex')}`,
        name: name || email.split('@')[0],
        email,
        phone: String(body.phone || '').trim() || undefined,
        address: String(body.address || '').trim() || undefined,
        city: String(body.city || '').trim() || undefined,
        postcode: String(body.postcode || '').trim().toUpperCase() || undefined,
        createdAt: new Date().toISOString(),
      };
      store.customers.push(customer);
      saveStore(store);
    } else if (name && customer.name !== name) {
      customer.name = name;
      saveStore(store);
    }
    const orders = store.orders.filter((o) => o.email.toLowerCase() === email);
    res.json({ customer, orders });
  });

  app.get('/api/account/orders', (req, res) => {
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!email) {
      res.json({ orders: [] });
      return;
    }
    const orders = store.orders.filter((o) => o.email.toLowerCase() === email);
    res.json({ orders });
  });

  // Admin summary
  app.get('/api/store-summary', requireAdmin, (_req, res) => {
    const revenue = store.orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((acc, o) => acc + o.total, 0);
    const lowStock = store.products.filter((p) => p.stock < 30).length;
    res.json({
      totalProducts: store.products.length,
      totalOrders: store.orders.length,
      revenue: Math.round(revenue * 100) / 100,
      lowStock,
      pendingOrders: store.orders.filter((o) => o.status === 'pending').length,
      openInquiries: store.inquiries.filter((i) => i.status === 'new').length,
      reviewCount: store.reviews.length,
      subscriberCount: store.newsletter.length,
    });
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const PORT = Number(process.env.PORT || 3000);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vanya Earth server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
