import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { VanyaLogo } from './VanyaLogo';
import type { AppRoute } from '../shared/types';

interface HeaderProps {
  route: AppRoute;
  cartCount: number;
  wishlistCount: number;
  isSignedIn: boolean;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

const NAV_ITEMS: { label: string; route: AppRoute; isActive: (r: AppRoute) => boolean }[] = [
  {
    label: 'Shop',
    route: { page: 'shop', category: 'all' },
    isActive: (r) => r.page === 'shop' && (!r.category || r.category === 'all'),
  },
  {
    label: 'Hair Care',
    route: { page: 'shop', category: 'hair-care' },
    isActive: (r) => r.page === 'shop' && r.category === 'hair-care',
  },
  {
    label: 'Face Care',
    route: { page: 'shop', category: 'face-care' },
    isActive: (r) => r.page === 'shop' && r.category === 'face-care',
  },
  {
    label: 'Body & Wellness',
    route: { page: 'shop', category: 'body-wellness' },
    isActive: (r) => r.page === 'shop' && r.category === 'body-wellness',
  },
  {
    label: 'Our Story',
    route: { page: 'our-story' },
    isActive: (r) => r.page === 'our-story',
  },
  {
    label: 'About',
    route: { page: 'about' },
    isActive: (r) => r.page === 'about',
  },
  {
    label: 'FAQ',
    route: { page: 'faq' },
    isActive: (r) => r.page === 'faq',
  },
  {
    label: 'Contact',
    route: { page: 'contact' },
    isActive: (r) => r.page === 'contact',
  },
];

const NAV_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 28,
  mass: 0.9,
};

export function Header({
  route,
  cartCount,
  wishlistCount,
  isSignedIn,
  onNavigate,
  onOpenCart,
  onOpenSearch,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const isHeroOverlay = route.page === 'home' && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (target: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-out ${
        isHeroOverlay
          ? 'bg-plum-night/20 backdrop-blur-xl border-b border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] text-white'
          : 'bg-porcelain/75 backdrop-blur-2xl border-b border-white/70 shadow-[0_12px_36px_-12px_rgba(40,18,74,0.16),inset_0_1px_0_rgba(255,255,255,0.9)] text-plum-deep'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:h-[76px] md:px-8">
        {/* Zone 1: Brand wordmark */}
        <motion.button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          aria-label="Vanya Earth home"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={NAV_SPRING}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-royal rounded-sm"
        >
          <VanyaLogo variant={isHeroOverlay ? 'light' : 'dark'} />
        </motion.button>

        {/* Zone 2: Smooth glossy liquid-glass navigation */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHoveredLabel(null)}
          className={`relative hidden lg:flex items-center gap-1 rounded-full p-1.5 transition-all duration-500 ${
            isHeroOverlay
              ? 'bg-white/[0.08] backdrop-blur-2xl border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.32),0_10px_32px_-6px_rgba(12,4,28,0.45)]'
              : 'bg-white/60 backdrop-blur-2xl border border-white/90 shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_8px_28px_-8px_rgba(83,52,127,0.18)]'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const active = item.isActive(route);
            const hovered = hoveredLabel === item.label;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.route)}
                onMouseEnter={() => setHoveredLabel(item.label)}
                aria-current={active ? 'page' : undefined}
                className={`relative z-10 cursor-pointer whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-royal ${
                  isHeroOverlay
                    ? active
                      ? 'text-plum-deep'
                      : hovered
                        ? 'text-white'
                        : 'text-white/85'
                    : active
                      ? 'text-white'
                      : hovered
                        ? 'text-plum-deep'
                        : 'text-ink-secondary'
                }`}
              >
                {/* Glossy magnetic hover pill */}
                {hovered && !active && (
                  <motion.span
                    layoutId="vanya-nav-hover-pill"
                    transition={NAV_SPRING}
                    aria-hidden="true"
                    className={`absolute inset-0 -z-10 rounded-full ${
                      isHeroOverlay
                        ? 'bg-gradient-to-b from-white/25 to-white/10 border border-white/25 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                        : 'bg-gradient-to-b from-white to-white/70 border border-white shadow-[inset_0_1px_0_rgba(255,255,255,1),0_4px_14px_-2px_rgba(83,52,127,0.14)]'
                    }`}
                  />
                )}

                {/* Glossy active tab pill with specular rim */}
                {active && (
                  <motion.span
                    layoutId="vanya-nav-active-pill"
                    transition={NAV_SPRING}
                    aria-hidden="true"
                    className={`absolute inset-0 -z-10 overflow-hidden rounded-full ${
                      isHeroOverlay
                        ? 'bg-gradient-to-b from-white via-white/95 to-lilac-soft/90 border border-white shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_6px_22px_-2px_rgba(255,255,255,0.45)]'
                        : 'bg-gradient-to-b from-iris via-violet-royal to-plum-deep border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_6px_20px_-4px_rgba(83,52,127,0.48)]'
                    }`}
                  />
                )}

                {/* Label with subtle smooth lift */}
                <motion.span
                  className="relative inline-flex items-center gap-1.5"
                  animate={{ y: hovered && !active ? -0.5 : 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  {active && (
                    <motion.span
                      layoutId="vanya-nav-active-dot"
                      transition={NAV_SPRING}
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        isHeroOverlay
                          ? 'bg-violet-royal shadow-[0_0_6px_rgba(83,52,127,0.5)]'
                          : 'bg-gold-soft shadow-[0_0_6px_rgba(252,211,77,0.75)]'
                      }`}
                    />
                  )}
                  <span>{item.label}</span>
                </motion.span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search + Wishlist + Account + Bag + mobile toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search catalog"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.93 }}
            transition={NAV_SPRING}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
              isHeroOverlay
                ? 'text-white/90 hover:bg-white/15 hover:text-white'
                : 'text-ink-secondary hover:bg-mist hover:text-plum-deep'
            }`}
          >
            <Search className="h-[18px] w-[18px]" />
          </motion.button>

          <motion.button
            type="button"
            onClick={() => handleNav({ page: 'wishlist' })}
            aria-label={`Saved wishlist (${wishlistCount})`}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.93 }}
            transition={NAV_SPRING}
            className={`relative hidden sm:inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
              isHeroOverlay
                ? 'text-white/90 hover:bg-white/15 hover:text-white'
                : route.page === 'wishlist'
                  ? 'bg-mist text-violet-royal'
                  : 'text-ink-secondary hover:bg-mist hover:text-plum-deep'
            }`}
          >
            <Heart className="h-[18px] w-[18px]" />
            <AnimatePresence>
              {wishlistCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold-soft ring-2 ring-white/80"
                />
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            onClick={() => handleNav({ page: 'account' })}
            aria-label={isSignedIn ? 'My Account' : 'Sign In'}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.93 }}
            transition={NAV_SPRING}
            className={`hidden sm:inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
              isHeroOverlay
                ? 'text-white/90 hover:bg-white/15 hover:text-white'
                : route.page === 'account' || isSignedIn
                  ? 'bg-mist text-violet-royal'
                  : 'text-ink-secondary hover:bg-mist hover:text-plum-deep'
            }`}
          >
            <User className="h-[18px] w-[18px]" />
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={NAV_SPRING}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full px-4 text-sm font-medium transition-all duration-300 ${
              isHeroOverlay
                ? 'bg-gradient-to-b from-white to-lilac-soft/90 text-plum-deep border border-white/80 shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_6px_20px_-4px_rgba(255,255,255,0.35)] hover:brightness-105'
                : 'bg-gradient-to-b from-iris to-violet-royal text-white border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_6px_18px_-4px_rgba(83,52,127,0.45)] hover:brightness-105'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">
              Bag (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={cartCount}
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 8, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="inline-block"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
              )
            </span>
          </motion.button>

          <motion.button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            whileTap={{ scale: 0.92 }}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full lg:hidden transition-colors ${
              isHeroOverlay ? 'text-white hover:bg-white/10' : 'text-plum-deep hover:bg-mist'
            }`}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </motion.button>
        </div>
      </div>

      {/* Animated Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-lilac-border bg-porcelain px-5 py-6 text-plum-deep lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleNav({ page: 'home' })}
                className={`py-3 text-left font-display text-lg font-medium border-b border-lilac-border/60 ${
                  route.page === 'home' ? 'text-violet-royal' : ''
                }`}
              >
                Home
              </button>
              {NAV_ITEMS.map((item, idx) => {
                const active = item.isActive(route);
                return (
                  <motion.button
                    key={item.label}
                    type="button"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => handleNav(item.route)}
                    className={`py-3 text-left font-display text-lg font-medium border-b border-lilac-border/60 ${
                      active ? 'text-violet-royal' : ''
                    }`}
                  >
                    {item.label}
                  </motion.button>
                );
              })}
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-ink-secondary">
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'wishlist' })}
                  className="py-2 text-left hover:text-violet-royal"
                >
                  Wishlist ({wishlistCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'account' })}
                  className="py-2 text-left hover:text-violet-royal"
                >
                  {isSignedIn ? 'My Account' : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'cart' })}
                  className="py-2 text-left hover:text-violet-royal"
                >
                  Shopping Bag ({cartCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'reviews' })}
                  className="py-2 text-left hover:text-violet-royal"
                >
                  Client Reviews
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
