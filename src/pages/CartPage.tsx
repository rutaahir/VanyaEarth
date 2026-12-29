import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../shared/catalog';
import {
  calculateCartTotals,
  formatGBP,
  validateVoucherCode,
} from '../utils/commerce';
import { SafeImage } from '../components/SafeImage';
import type { AppRoute, CartItem } from '../shared/types';

interface CartPageProps {
  items: CartItem[];
  voucherCode: string;
  onApplyVoucher: (code: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartPage({
  items,
  voucherCode,
  onApplyVoucher,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}: CartPageProps) {
  const [voucherInput, setVoucherInput] = useState(voucherCode);
  const [voucherFeedback, setVoucherFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const totals = calculateCartTotals(items, 'standard', voucherCode);

  const handleVoucherSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateVoucherCode(voucherInput, totals.subtotal);
    if (res.valid && res.code) {
      onApplyVoucher(res.code);
      setVoucherFeedback({ ok: true, message: res.message });
    } else {
      setVoucherFeedback({ ok: false, message: res.message });
    }
  };

  const handleClearVoucher = () => {
    onApplyVoucher('');
    setVoucherInput('');
    setVoucherFeedback(null);
  };

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-lilac-border pb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              Organic Botanical Care · London Apothecary
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium text-plum-deep md:text-5xl">
              Your Botanical Bag
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
              Review your selected organic alkaline formulations, apply voucher codes, and enjoy
              complimentary tracked delivery across the UK on orders over £
              {COMPANY_INFO.freeShippingThreshold}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'all' })}
            className="cursor-pointer text-sm font-medium text-violet-royal hover:underline"
          >
            Continue Shopping →
          </button>
        </div>

        {items.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-lilac-border bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mist text-violet-royal">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-medium text-plum-deep">
              Your botanical bag is currently empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
              Experience natural cellular harmony with our 12 curated alkaline botanical elixirs
              for hair, face, and body.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'all' })}
              className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full bg-violet-royal px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-violet-hover"
            >
              Discover The 12 Rituals <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Bag items */}
            <div className="space-y-6 lg:col-span-8">
              {/* Free UK Delivery progress */}
              <div className="rounded-xl border border-lilac-border bg-white p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-plum-deep">
                    <Truck className="h-4 w-4 text-violet-royal" />
                    {totals.qualifiesForFreeShipping
                      ? 'Complimentary Royal Mail Tracked 48 UK Delivery unlocked'
                      : `Add ${formatGBP(totals.amountToFreeShipping)} more for FREE UK Delivery (> £${COMPANY_INFO.freeShippingThreshold})`}
                  </span>
                  <span className="text-xs font-medium tabular-nums text-ink-muted">
                    {totals.freeShippingProgress}%
                  </span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mist">
                  <div
                    className="h-full rounded-full bg-violet-royal transition-all duration-300"
                    style={{ width: `${totals.freeShippingProgress}%` }}
                  />
                </div>
              </div>

              {/* Items list */}
              <div className="divide-y divide-lilac-border rounded-2xl border border-lilac-border bg-white">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'product', slug: item.slug })}
                        className="h-24 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-lilac-border bg-porcelain"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.12em] text-violet-royal uppercase">
                          {item.categoryLabel}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product', slug: item.slug })}
                          className="mt-0.5 cursor-pointer text-left font-display text-lg font-medium text-plum-deep hover:text-violet-royal"
                        >
                          {item.name}
                        </button>
                        <p className="mt-0.5 text-xs text-ink-muted">{item.size}</p>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-plum-deep tabular-nums">
                            {formatGBP(item.price)}
                          </span>
                          {item.originalPrice > item.price && (
                            <span className="text-xs text-ink-muted line-through tabular-nums">
                              {formatGBP(item.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:justify-end">
                      <div className="inline-flex items-center rounded-full border border-lilac-border bg-porcelain">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center text-plum-deep hover:text-violet-royal"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium tabular-nums text-plum-deep">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center text-plum-deep hover:text-violet-royal"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="w-20 text-right text-sm font-semibold text-plum-deep tabular-nums">
                        {formatGBP(item.price * item.quantity)}
                      </p>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="cursor-pointer rounded-full p-2 text-ink-muted transition-colors hover:bg-mist hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Voucher & Order Summary */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 rounded-2xl border border-lilac-border bg-white p-6">
                <h2 className="font-display text-2xl font-medium text-plum-deep">
                  Order Summary
                </h2>

                {/* Voucher Form */}
                <form onSubmit={handleVoucherSubmit} className="mt-5 border-b border-lilac-border pb-5">
                  <label
                    htmlFor="bag-voucher"
                    className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-plum-deep uppercase"
                  >
                    <Tag className="h-3.5 w-3.5 text-violet-royal" />
                    Voucher Code
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="bag-voucher"
                      type="text"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value)}
                      placeholder="e.g. VANYA10 or RITUAL15"
                      className="min-w-0 flex-1 rounded-lg border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep uppercase placeholder:normal-case focus:border-violet-royal focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg border border-violet-royal px-4 py-2 text-sm font-medium text-violet-royal transition-colors hover:bg-violet-royal hover:text-white"
                    >
                      Apply
                    </button>
                  </div>
                  {totals.voucherCode && (
                    <div className="mt-2.5 flex items-center justify-between rounded-lg bg-mist px-3 py-1.5 text-xs text-plum-deep">
                      <span>
                        Code <strong>{totals.voucherCode}</strong> active (−
                        {formatGBP(totals.voucherDiscount)})
                      </span>
                      <button
                        type="button"
                        onClick={handleClearVoucher}
                        aria-label="Remove voucher"
                        className="cursor-pointer text-ink-muted hover:text-plum-deep"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  {voucherFeedback && (
                    <p
                      className={`mt-2 text-xs ${
                        voucherFeedback.ok ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {voucherFeedback.message}
                    </p>
                  )}
                </form>

                {/* Totals */}
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-ink-secondary">
                    <dt>Subtotal ({totals.itemCount} items)</dt>
                    <dd className="font-medium text-plum-deep tabular-nums">
                      {formatGBP(totals.subtotal)}
                    </dd>
                  </div>
                  {totals.discountSavings > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <dt>Canonical Formulation Savings</dt>
                      <dd className="font-medium tabular-nums">
                        −{formatGBP(totals.discountSavings)}
                      </dd>
                    </div>
                  )}
                  {totals.voucherDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <dt>Voucher ({totals.voucherCode})</dt>
                      <dd className="font-medium tabular-nums">
                        −{formatGBP(totals.voucherDiscount)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between text-ink-secondary">
                    <dt>UK Delivery (Royal Mail Tracked 48)</dt>
                    <dd className="font-medium text-plum-deep tabular-nums">
                      {totals.shippingCost === 0 ? 'Complimentary' : formatGBP(totals.shippingCost)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-lilac-border pt-3 text-base font-semibold text-plum-deep">
                    <dt>Total (incl. VAT)</dt>
                    <dd className="tabular-nums">{formatGBP(totals.total)}</dd>
                  </div>
                  <p className="text-[11px] text-ink-muted tabular-nums">
                    Includes HMRC Standard 20% UK VAT ({formatGBP(totals.vatIncluded)})
                  </p>
                </dl>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'checkout' })}
                  className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-violet-royal px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-violet-hover"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-muted">
                  <ShieldCheck className="h-4 w-4 text-violet-royal" />
                  <span>30-Day Ritual Guarantee · Secure UK Checkout</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
