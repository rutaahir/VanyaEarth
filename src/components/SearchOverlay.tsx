import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatGBP, filterAndSortProducts } from '../utils/commerce';
import { SafeImage } from './SafeImage';
import type { CategorySlug, Product } from '../shared/types';

interface SearchOverlayProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (slug: string) => void;
  onViewAllResults: (query: string, category?: CategorySlug | 'all') => void;
}

export function SearchOverlay({
  open,
  products,
  onClose,
  onSelectProduct,
  onViewAllResults,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const matches = useMemo(
    () => filterAndSortProducts(products, { query, sort: 'featured' }).slice(0, 6),
    [products, query],
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search Vanya Earth formulations"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-plum-night/60"
          />

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-xl border border-lilac-border bg-porcelain shadow-2xl"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onClose();
                onViewAllResults(query, 'all');
              }}
              className="flex items-center gap-3 border-b border-lilac-border px-5 py-4"
            >
              <Search className="h-5 w-5 shrink-0 text-violet-royal" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search formulations, botanicals (e.g. lavender, tulsi, argan)…"
                aria-label="Search formulations"
                className="min-w-0 flex-1 bg-transparent text-base text-plum-deep placeholder:text-ink-subtle/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-mist hover:text-plum-deep"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-medium text-ink-subtle">
                  {query.trim() ? `Results for “${query.trim()}”` : 'Popular Formulations'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewAllResults(query, 'all');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-violet-royal hover:underline"
                >
                  <span>View all in Shop</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {matches.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-muted">
                  No formulations matched “{query}”. Try searching for Hair Care, Face Oil, or Lavender.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {matches.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product.slug);
                      }}
                      className="flex cursor-pointer items-center gap-3.5 rounded-lg border border-lilac-border bg-white p-2.5 text-left transition-colors hover:border-violet-royal/40 hover:bg-whisper"
                    >
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        className="h-16 w-14 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-semibold text-plum-deep">
                          {product.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-subtle">
                          {product.categoryLabel} · {product.label}
                        </p>
                        <p className="mt-1 text-xs font-semibold tabular-nums text-violet-royal">
                          {formatGBP(product.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
