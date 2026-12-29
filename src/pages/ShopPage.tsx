import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { BRAND_ASSETS, CATEGORIES, COMPANY_INFO } from '../shared/catalog';
import { filterAndSortProducts } from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import type { AppRoute, CategorySlug, Product, SortOption } from '../shared/types';

interface ShopPageProps {
  products: Product[];
  wishlist: string[];
  initialCategory?: CategorySlug | 'all';
  initialQuery?: string;
  onNavigate: (route: AppRoute) => void;
  onAddToBag: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ShopPage({
  products,
  wishlist,
  initialCategory = 'all',
  initialQuery = '',
  onNavigate,
  onAddToBag,
  onQuickView,
  onToggleWishlist,
}: ShopPageProps) {
  const [category, setCategory] = useState<CategorySlug | 'all'>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState<number>(40);
  const [sort, setSort] = useState<SortOption>('featured');

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const counts = useMemo(
    () => ({
      all: products.length,
      'hair-care': products.filter((p) => p.category === 'hair-care').length,
      'face-care': products.filter((p) => p.category === 'face-care').length,
      'body-wellness': products.filter((p) => p.category === 'body-wellness').length,
    }),
    [products],
  );

  const activeCategoryMeta =
    category === 'all' ? null : CATEGORIES.find((c) => c.slug === category) || null;

  const filtered = useMemo(
    () => filterAndSortProducts(products, { category, query, maxPrice, sort }),
    [products, category, query, maxPrice, sort],
  );

  const hasFilters = category !== 'all' || query.trim() !== '' || maxPrice < 40;

  return (
    <div className="bg-porcelain pt-24 pb-24">
      {/* Collection Banner */}
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-xl border border-lilac-border bg-white lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 md:p-10 lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              {activeCategoryMeta ? activeCategoryMeta.subtitle : 'Curated Botanical Care'}
            </p>
            <h1 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-tight text-plum-deep">
              {activeCategoryMeta
                ? `${activeCategoryMeta.name} Collection`
                : 'The 12 Alkaline Botanical Formulations'}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
              {activeCategoryMeta
                ? activeCategoryMeta.description
                : `Crafted with cold-pressed organic botanicals and buffered to optimal physiological alkaline equilibrium (${COMPANY_INFO.phRange}).`}
            </p>
          </div>
          <div
            className={`relative flex h-64 w-full items-center justify-center overflow-hidden lg:col-span-5 lg:h-[320px] ${
              activeCategoryMeta ? 'bg-whisper' : 'bg-[#080410]'
            }`}
          >
            <SafeImage
              src={activeCategoryMeta ? activeCategoryMeta.image : BRAND_ASSETS.elixirSpotlight}
              alt={activeCategoryMeta ? activeCategoryMeta.name : 'Vanya Earth Botanical Collection'}
              className="h-full w-full object-contain object-center"
            />
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="mt-10 flex flex-col gap-5 border-b border-lilac-border pb-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Segmented Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-whisper p-1"
            role="tablist"
            aria-label="Filter by category"
          >
            {[
              { id: 'all' as const, label: 'All', count: counts.all },
              { id: 'hair-care' as const, label: 'Hair Care', count: counts['hair-care'] },
              { id: 'face-care' as const, label: 'Face Care', count: counts['face-care'] },
              {
                id: 'body-wellness' as const,
                label: 'Body & Wellness',
                count: counts['body-wellness'],
              },
            ].map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(tab.id);
                    onNavigate({ page: 'shop', category: tab.id });
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-violet-royal text-white shadow-sm'
                      : 'text-ink-secondary hover:text-plum-deep'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`tabular-nums ${active ? 'text-lilac-soft' : 'text-ink-subtle'}`}>
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Max Price + Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search rituals…"
                aria-label="Search products"
                className="w-full rounded-md border border-lilac-border bg-white py-2 pl-9 pr-3 text-sm text-plum-deep placeholder:text-ink-subtle/70 focus:border-violet-royal focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 rounded-md border border-lilac-border bg-white px-3 py-2 text-xs text-ink-secondary">
              <SlidersHorizontal className="h-3.5 w-3.5 text-violet-royal" />
              <span className="whitespace-nowrap">Up to <strong className="tabular-nums text-plum-deep">£{maxPrice}</strong></span>
              <input
                type="range"
                min={18}
                max={40}
                step={2}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Maximum price filter"
                className="w-20 accent-violet-royal"
              />
            </label>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="cursor-pointer rounded-md border border-lilac-border bg-white px-3 py-2 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Result count */}
        <div className="mt-5 flex items-center justify-between text-xs text-ink-subtle">
          <p className="tabular-nums">
            Showing <strong className="text-plum-deep">{filtered.length}</strong> of {products.length} formulations
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
                setMaxPrice(40);
                onNavigate({ page: 'shop', category: 'all' });
              }}
              className="inline-flex cursor-pointer items-center gap-1 font-medium text-violet-royal hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-xl border border-lilac-border bg-white py-16 text-center">
            <p className="font-display text-2xl text-plum-deep">No matching formulations</p>
            <p className="mt-2 text-sm text-ink-muted">
              Adjust your search term, category, or price slider to explore the full collection.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
                setMaxPrice(40);
              }}
              className="mt-6 cursor-pointer rounded-md bg-violet-royal px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-hover"
            >
              Show All Formulations
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.includes(product.id)}
                onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToBag={onAddToBag}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
