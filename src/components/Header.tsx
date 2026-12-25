import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { VanyaLogo } from './VanyaLogo';
import type { AppRoute } from '../shared/types';

interface HeaderProps {
  route: AppRoute;
  cartCount: number;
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
];

export function Header({
  route,
  cartCount,
  onNavigate,
  onOpenCart,
  onOpenSearch,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        isHeroOverlay
          ? 'bg-transparent text-white'
          : 'bg-porcelain/95 text-plum-deep border-b border-lilac-border backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 md:h-[72px] md:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          aria-label="Vanya Earth home"
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-royal rounded-sm"
        >
          <VanyaLogo variant={isHeroOverlay ? 'light' : 'dark'} />
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = item.isActive(route);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`nav-underline cursor-pointer whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                  isHeroOverlay
                    ? 'text-white/90 hover:text-white'
                    : active
                      ? 'text-violet-royal'
                      : 'text-ink-secondary hover:text-plum-deep'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search + primary Bag action + mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search catalog"
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
              isHeroOverlay
                ? 'text-white/90 hover:bg-white/10 hover:text-white'
                : 'text-ink-secondary hover:bg-mist hover:text-plum-deep'
            }`}
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${
              isHeroOverlay
                ? 'bg-white text-plum-deep hover:bg-lilac-soft'
                : 'bg-violet-royal text-white hover:bg-violet-hover'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full lg:hidden transition-colors ${
              isHeroOverlay ? 'text-white hover:bg-white/10' : 'text-plum-deep hover:bg-mist'
            }`}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-lilac-border bg-porcelain px-5 py-6 text-plum-deep lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav({ page: 'home' })}
              className="py-3 text-left font-display text-lg font-medium border-b border-lilac-border/60"
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.route)}
                className="py-3 text-left font-display text-lg font-medium border-b border-lilac-border/60"
              >
                {item.label}
              </button>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-ink-secondary">
              <button type="button" onClick={() => handleNav({ page: 'about' })} className="py-2 text-left hover:text-violet-royal">
                About Us
              </button>
              <button type="button" onClick={() => handleNav({ page: 'faq' })} className="py-2 text-left hover:text-violet-royal">
                FAQ
              </button>
              <button type="button" onClick={() => handleNav({ page: 'reviews' })} className="py-2 text-left hover:text-violet-royal">
                Reviews
              </button>
              <button type="button" onClick={() => handleNav({ page: 'contact' })} className="py-2 text-left hover:text-violet-royal">
                Contact
              </button>
              <button type="button" onClick={() => handleNav({ page: 'wishlist' })} className="py-2 text-left hover:text-violet-royal">
                Wishlist
              </button>
              <button type="button" onClick={() => handleNav({ page: 'admin' })} className="py-2 text-left hover:text-violet-royal">
                Store Admin
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
