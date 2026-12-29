import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { COMPANY_INFO } from '../shared/catalog';
import { calculateCartTotals, formatGBP } from '../utils/commerce';
import { SafeImage } from './SafeImage';
import type { CartItem } from '../shared/types';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  voucherCode?: string;
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onViewBag: () => void;
  onCheckout: () => void;
  onBrowseShop: () => void;
  onOpenProduct: (slug: string) => void;
}

export function CartDrawer({
  open,
  items,
  voucherCode,
  onClose,
  onUpdateQty,
  onRemove,
  onViewBag,
  onCheckout,
  onBrowseShop,
  onOpenProduct,
}: CartDrawerProps) {
  const totals = calculateCartTotals(items, 'standard', voucherCode);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-plum-night/55"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-porcelain shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-lilac-border px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-violet-royal" />
                <h2 className="font-display text-xl font-medium text-plum-deep">
                  Shopping Bag
                </h2>
                <span className="text-sm text-ink-subtle tabular-nums">({totals.itemCount})</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-mist hover:text-plum-deep"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free UK Shipping progress bar */}
            {items.length > 0 && (
              <div className="border-b border-lilac-border bg-whisper px-6 py-3.5">
                <div className="flex items-center gap-2 text-xs text-plum-deep">
                  <Truck className="h-4 w-4 shrink-0 text-violet-royal" />
                  {totals.qualifiesForFreeShipping ? (
                    <span className="font-medium">
                      Complimentary UK Royal Mail Tracked 48 unlocked.
                    </span>
                  ) : (
                    <span>
                      Add <strong className="tabular-nums">{formatGBP(totals.amountToFreeShipping)}</strong> more for free UK delivery (over £{COMPANY_INFO.freeShippingThreshold}).
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-lilac-border">
                  <div
                    className="h-full rounded-full bg-violet-royal transition-all duration-300"
                    style={{ width: `${totals.freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Item list */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-10 w-10 text-iris-light" />
                  <p className="mt-4 font-display text-xl text-plum-deep">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-ink-muted">
                    Explore our 12 physiological alkaline formulations for hair, face, and body care.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBrowseShop();
                    }}
                    className="mt-6 cursor-pointer rounded-md bg-violet-royal px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-hover"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-lilac-border">
                  {items.map((item) => (
                    <li key={item.productId} className="flex gap-4 py-4 first:pt-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProduct(item.slug);
                        }}
                        className="h-24 w-20 shrink-0 cursor-pointer overflow-hidden rounded-md bg-whisper"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenProduct(item.slug);
                              }}
                              className="cursor-pointer text-left font-display text-base font-medium leading-snug text-plum-deep hover:text-violet-royal"
                            >
                              {item.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemove(item.productId)}
                              aria-label={`Remove ${item.name}`}
                              className="cursor-pointer p-1 text-ink-muted hover:text-danger"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-subtle">
                            {item.categoryLabel} · {item.size.split(' e ')[0]}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-md border border-lilac-border bg-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-ink-secondary hover:bg-mist"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold tabular-nums text-plum-deep">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-ink-secondary hover:bg-mist"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="text-right tabular-nums">
                            <span className="text-sm font-semibold text-plum-deep">
                              {formatGBP(item.price * item.quantity)}
                            </span>
                            {item.originalPrice > item.price && (
                              <span className="ml-1.5 text-xs text-ink-muted line-through">
                                {formatGBP(item.originalPrice * item.quantity)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer totals */}
            {items.length > 0 && (
              <div className="border-t border-lilac-border bg-white px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-ink-secondary">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-medium">{formatGBP(totals.subtotal)}</span>
                  </div>
                  {totals.discountSavings > 0 && (
                    <div className="flex justify-between text-success">
                      <span>Collection savings</span>
                      <span className="tabular-nums font-medium">−{formatGBP(totals.discountSavings)}</span>
                    </div>
                  )}
                  {totals.voucherDiscount > 0 && (
                    <div className="flex justify-between text-success">
                      <span>Voucher ({totals.voucherCode})</span>
                      <span className="tabular-nums font-medium">−{formatGBP(totals.voucherDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-ink-secondary">
                    <span>UK Tracked 48 Delivery</span>
                    <span className="tabular-nums font-medium">
                      {totals.shippingCost === 0 ? 'Complimentary' : formatGBP(totals.shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-lilac-border pt-2.5 text-base font-semibold text-plum-deep">
                    <span>Total (incl. VAT)</span>
                    <span className="tabular-nums">{formatGBP(totals.total)}</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewBag();
                    }}
                    className="w-full cursor-pointer rounded-md border border-violet-royal py-3 text-sm font-semibold text-violet-royal transition-colors hover:bg-mist"
                  >
                    View Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onCheckout();
                    }}
                    className="w-full cursor-pointer rounded-md bg-violet-royal py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-hover"
                  >
                    Checkout · {formatGBP(totals.total)}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
