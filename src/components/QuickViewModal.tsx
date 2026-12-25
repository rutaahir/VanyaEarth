import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { computeSavingsPercent, formatGBP } from '../utils/commerce';
import { SafeImage } from './SafeImage';
import type { Product } from '../shared/types';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, quantity: number) => void;
  onOpenProduct: (slug: string) => void;
}

export function QuickViewModal({
  product,
  onClose,
  onAddToBag,
  onOpenProduct,
}: QuickViewModalProps) {
  const [qty, setQty] = useState(1);

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-plum-night/60"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-xl border border-lilac-border bg-porcelain shadow-2xl md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-plum-deep hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[4/3] w-full bg-whisper md:aspect-auto md:h-full">
              <SafeImage
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col p-6 md:p-8">
              <p className="text-xs font-medium text-ink-subtle">
                {product.categoryLabel} · {product.sku}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-plum-deep">
                {product.name}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                <span className="inline-flex items-center gap-1 text-plum-deep font-medium">
                  <Star className="h-3.5 w-3.5 fill-gold-bright text-gold-bright" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} reviews)</span>
                <span aria-hidden="true">·</span>
                <span>{product.phRange}</span>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-2xl font-semibold text-plum-deep">
                  {formatGBP(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-sm text-ink-muted line-through">
                      {formatGBP(product.originalPrice)}
                    </span>
                    <span className="text-xs font-medium text-violet-royal">
                      Save {computeSavingsPercent(product.price, product.originalPrice)}%
                    </span>
                  </>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                {product.fullDescription}
              </p>

              <p className="mt-4 text-xs text-ink-subtle">
                <strong className="text-plum-deep">Key botanicals:</strong>{' '}
                {product.keyBotanicals.join(' · ')}
              </p>

              <div className="mt-6 flex items-center gap-3">
                <div className="inline-flex items-center rounded-md border border-lilac-border bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-10 w-9 cursor-pointer items-center justify-center hover:bg-mist"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums text-plum-deep">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock || 10, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-10 w-9 cursor-pointer items-center justify-center hover:bg-mist"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product, qty);
                    setQty(1);
                    onClose();
                  }}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-violet-royal px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-hover"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Bag</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenProduct(product.slug);
                }}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-medium text-violet-royal hover:underline"
              >
                <span>View full formulation & 3D vessel</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
