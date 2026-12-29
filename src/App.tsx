import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { SEED_PRODUCTS, SEED_REVIEWS } from './shared/catalog';
import { addItemToCart, updateCartQuantity } from './utils/commerce';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { QuickViewModal } from './components/QuickViewModal';
import { CookieModal } from './components/CookieModal';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { AccountPage } from './pages/AccountPage';
import { CheckoutPage, OrderConfirmationPage } from './pages/CheckoutPage';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  LegalPage,
  OurStoryPage,
  ReviewsPage,
  WishlistPage,
} from './pages/EditorialPages';
import { AdminPage } from './pages/AdminPage';
import type {
  AppRoute,
  CartItem,
  CategorySlug,
  CustomerProfile,
  LegalSlug,
  Order,
  Product,
  Review,
} from './shared/types';

const CART_KEY = 'vanya-earth-cart-v1';
const WISHLIST_KEY = 'vanya-earth-wishlist-v1';
const CUSTOMER_KEY = 'vanya-earth-customer-v1';
const VOUCHER_KEY = 'vanya-earth-voucher-v1';

const VALID_LEGAL_SLUGS: LegalSlug[] = [
  'privacy-policy',
  'terms-and-conditions',
  'delivery',
  'returns-refunds',
  'cookie-policy',
  'cancellation',
  'payment',
  'vat-tax',
  'accessibility',
  'complaints',
  'contact-company',
];

function parseRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  if (path === '/shop') {
    const cat = params.get('category') as CategorySlug | 'all' | null;
    const query = params.get('q') || undefined;
    return {
      page: 'shop',
      category: cat && ['hair-care', 'face-care', 'body-wellness', 'all'].includes(cat) ? cat : 'all',
      query,
    };
  }
  if (path.startsWith('/products/')) {
    const slug = path.slice('/products/'.length);
    if (slug) return { page: 'product', slug };
  }
  if (path === '/about') return { page: 'about' };
  if (path === '/our-story') return { page: 'our-story' };
  if (path === '/contact') return { page: 'contact' };
  if (path === '/faq') return { page: 'faq' };
  if (path === '/reviews') return { page: 'reviews' };
  if (path === '/wishlist') return { page: 'wishlist' };
  if (path === '/cart') return { page: 'cart' };
  if (path === '/account') return { page: 'account' };
  if (path === '/checkout') return { page: 'checkout' };
  if (path === '/admin') return { page: 'admin' };
  if (path.startsWith('/legal/')) {
    const topic = path.slice('/legal/'.length) as LegalSlug;
    if (VALID_LEGAL_SLUGS.includes(topic)) return { page: 'legal', topic };
  }
  return { page: 'home' };
}

function routeToUrl(r: AppRoute): string {
  switch (r.page) {
    case 'home':
      return '/';
    case 'shop': {
      const qs = new URLSearchParams();
      if (r.category && r.category !== 'all') qs.set('category', r.category);
      if (r.query) qs.set('q', r.query);
      const qStr = qs.toString();
      return qStr ? `/shop?${qStr}` : '/shop';
    }
    case 'product':
      return `/products/${r.slug}`;
    case 'about':
      return '/about';
    case 'our-story':
      return '/our-story';
    case 'contact':
      return '/contact';
    case 'faq':
      return '/faq';
    case 'reviews':
      return '/reviews';
    case 'wishlist':
      return '/wishlist';
    case 'cart':
      return '/cart';
    case 'account':
      return '/account';
    case 'checkout':
      return '/checkout';
    case 'order-confirmation':
      return `/order-confirmation/${r.orderId}`;
    case 'legal':
      return `/legal/${r.topic}`;
    case 'admin':
      return '/admin';
  }
}

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [cart, setCart] = useState<CartItem[]>(() => loadLocal<CartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadLocal<string[]>(WISHLIST_KEY, []));
  const [customer, setCustomer] = useState<CustomerProfile | null>(() =>
    loadLocal<CustomerProfile | null>(CUSTOMER_KEY, null),
  );
  const [voucherCode, setVoucherCode] = useState<string>(() =>
    loadLocal<string>(VOUCHER_KEY, ''),
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const fetchCatalog = useCallback(async () => {
    try {
      const [prodRes, revRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/reviews'),
      ]);
      if (prodRes.ok) {
        const data = await prodRes.json();
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      }
      if (revRes.ok) {
        const data = await revRes.json();
        if (Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      }
    } catch {
      // Keep bundled canonical catalog if offline
    }
  }, []);

  useEffect(() => {
    void fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    } catch {
      // ignore storage errors
    }
  }, [customer]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOUCHER_KEY, JSON.stringify(voucherCode));
    } catch {
      // ignore storage errors
    }
  }, [voucherCode]);

  useEffect(() => {
    const onPopState = () => setRoute(parseRouteFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  const navigate = (next: AppRoute) => {
    setRoute(next);
    const nextUrl = routeToUrl(next);
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToBag = (product: Product, quantity = 1) => {
    setCart((prev) => addItemToCart(prev, product, quantity));
    setCartOpen(true);
    showToast(`Added ${product.name} to your bag`);
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    setCart((prev) => addItemToCart(prev, product, quantity));
    navigate({ page: 'checkout' });
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleOrderPlaced = (order: Order) => {
    setLastOrder(order);
    setCart([]);
    void fetchCatalog();
    navigate({ page: 'order-confirmation', orderId: order.id });
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return (
          <HomePage
            products={products}
            reviews={reviews}
            wishlist={wishlist}
            onNavigate={navigate}
            onAddToBag={(p) => handleAddToBag(p, 1)}
            onQuickView={setQuickViewProduct}
            onToggleWishlist={handleToggleWishlist}
          />
        );
      case 'shop':
        return (
          <ShopPage
            products={products}
            wishlist={wishlist}
            initialCategory={route.category ?? 'all'}
            initialQuery={route.query ?? ''}
            onNavigate={navigate}
            onAddToBag={(p) => handleAddToBag(p, 1)}
            onQuickView={setQuickViewProduct}
            onToggleWishlist={handleToggleWishlist}
          />
        );
      case 'product': {
        const product = products.find((p) => p.slug === route.slug) || products[0];
        return (
          <ProductDetailPage
            product={product}
            allProducts={products}
            reviews={reviews}
            isWishlisted={wishlist.includes(product.id)}
            wishlist={wishlist}
            onNavigate={navigate}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
            onQuickView={setQuickViewProduct}
            onToggleWishlist={handleToggleWishlist}
            onReviewCreated={(rev) => {
              setReviews((prev) => [rev, ...prev]);
              void fetchCatalog();
            }}
          />
        );
      }
      case 'about':
        return <AboutPage onNavigate={navigate} />;
      case 'our-story':
        return <OurStoryPage onNavigate={navigate} />;
      case 'contact':
        return <ContactPage />;
      case 'faq':
        return <FaqPage onNavigate={navigate} />;
      case 'reviews':
        return <ReviewsPage reviews={reviews} products={products} onNavigate={navigate} />;
      case 'wishlist':
        return (
          <WishlistPage
            products={products}
            wishlist={wishlist}
            onNavigate={navigate}
            onAddToBag={(p) => handleAddToBag(p, 1)}
            onQuickView={setQuickViewProduct}
            onToggleWishlist={handleToggleWishlist}
          />
        );
      case 'cart':
        return (
          <CartPage
            items={cart}
            voucherCode={voucherCode}
            onApplyVoucher={(code) => setVoucherCode(code)}
            onUpdateQuantity={(productId, qty) =>
              setCart((prev) => updateCartQuantity(prev, productId, qty))
            }
            onRemoveItem={(productId) =>
              setCart((prev) => updateCartQuantity(prev, productId, 0))
            }
            onNavigate={navigate}
          />
        );
      case 'account':
        return (
          <AccountPage
            customer={customer}
            wishlistCount={wishlist.length}
            onSignIn={(cust) => {
              setCustomer(cust);
              showToast(`Signed in as ${cust.name}`);
            }}
            onSignOut={() => {
              setCustomer(null);
              showToast('Signed out');
            }}
            onNavigate={navigate}
          />
        );
      case 'checkout':
        return (
          <CheckoutPage
            items={cart}
            voucherCode={voucherCode}
            onOrderPlaced={(order) => {
              setVoucherCode('');
              handleOrderPlaced(order);
            }}
            onNavigate={navigate}
          />
        );
      case 'order-confirmation':
        return <OrderConfirmationPage order={lastOrder} onNavigate={navigate} />;
      case 'legal':
        return (
          <LegalPage
            topic={route.topic}
            onNavigate={navigate}
            onOpenCookieSettings={() => setCookieModalOpen(true)}
          />
        );
      case 'admin':
        return (
          <AdminPage
            products={products}
            reviews={reviews}
            onRefreshData={fetchCatalog}
            onNavigateHome={() => navigate({ page: 'home' })}
          />
        );
    }
  };

  const isAdminRoute = route.page === 'admin';

  return (
    <div className="flex min-h-screen flex-col bg-porcelain text-ink">
      {!isAdminRoute && (
        <Header
          route={route}
          cartCount={cartCount}
          wishlistCount={wishlist.length}
          isSignedIn={Boolean(customer)}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />
      )}

      <main className="flex-1">{renderPage()}</main>

      {!isAdminRoute && (
        <Footer
          onNavigate={navigate}
          onOpenCookieSettings={() => setCookieModalOpen(true)}
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        voucherCode={voucherCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(productId, qty) =>
          setCart((prev) => updateCartQuantity(prev, productId, qty))
        }
        onRemove={(productId) =>
          setCart((prev) => updateCartQuantity(prev, productId, 0))
        }
        onViewBag={() => navigate({ page: 'cart' })}
        onCheckout={() => navigate({ page: 'checkout' })}
        onBrowseShop={() => navigate({ page: 'shop', category: 'all' })}
        onOpenProduct={(slug) => navigate({ page: 'product', slug })}
      />

      <CookieModal
        open={cookieModalOpen}
        onClose={() => setCookieModalOpen(false)}
        onSaved={() => showToast('Cookie preferences saved')}
      />

      <SearchOverlay
        open={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(slug) => navigate({ page: 'product', slug })}
        onViewAllResults={(query, category) =>
          navigate({ page: 'shop', category: category ?? 'all', query })
        }
      />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={handleAddToBag}
        onOpenProduct={(slug) => navigate({ page: 'product', slug })}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-plum-deep px-5 py-2.5 text-xs font-medium text-white shadow-xl"
          >
            <Check className="h-3.5 w-3.5 text-gold-soft" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
