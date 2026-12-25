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
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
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
import type { AppRoute, CartItem, Order, Product, Review } from './shared/types';

const CART_KEY = 'vanya-earth-cart-v1';
const WISHLIST_KEY = 'vanya-earth-wishlist-v1';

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
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [cart, setCart] = useState<CartItem[]>(() => loadLocal<CartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadLocal<string[]>(WISHLIST_KEY, []));
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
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
      case 'checkout':
        return (
          <CheckoutPage
            items={cart}
            onOrderPlaced={handleOrderPlaced}
            onNavigate={navigate}
          />
        );
      case 'order-confirmation':
        return <OrderConfirmationPage order={lastOrder} onNavigate={navigate} />;
      case 'legal':
        return <LegalPage topic={route.topic} />;
      case 'admin':
        return (
          <AdminPage
            products={products}
            reviews={reviews}
            onRefreshData={fetchCatalog}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-porcelain text-ink">
      <Header
        route={route}
        cartCount={cartCount}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-1">{renderPage()}</main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(productId, qty) =>
          setCart((prev) => updateCartQuantity(prev, productId, qty))
        }
        onRemove={(productId) =>
          setCart((prev) => updateCartQuantity(prev, productId, 0))
        }
        onCheckout={() => navigate({ page: 'checkout' })}
        onBrowseShop={() => navigate({ page: 'shop', category: 'all' })}
        onOpenProduct={(slug) => navigate({ page: 'product', slug })}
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
