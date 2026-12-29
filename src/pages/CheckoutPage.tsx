import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Lock, ShoppingBag, Truck } from 'lucide-react';
import { COMPANY_INFO } from '../shared/catalog';
import { calculateCartTotals, formatGBP } from '../utils/commerce';
import { SafeImage } from '../components/SafeImage';
import type { AppRoute, CartItem, Order } from '../shared/types';

interface CheckoutPageProps {
  items: CartItem[];
  voucherCode?: string;
  onOrderPlaced: (order: Order) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CheckoutPage({ items, voucherCode, onOrderPlaced, onNavigate }: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totals = calculateCartTotals(items, deliveryMethod, voucherCode);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-5 pt-32 pb-28 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-iris-light" />
        <h1 className="mt-4 font-display text-3xl text-plum-deep">Your bag is empty</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Add a botanical formulation to your bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'all' })}
          className="mt-6 cursor-pointer rounded-md bg-violet-royal px-6 py-3 text-sm font-semibold text-white hover:bg-violet-hover"
        >
          Explore Collection
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !address.trim() || !city.trim() || !postcode.trim()) {
      setError('Please complete all required delivery details.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          postcode: postcode.trim(),
          country: 'United Kingdom',
          notes: notes.trim(),
          deliveryMethod,
          paymentMethod,
          voucherCode: voucherCode || undefined,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not place order.');
      onOrderPlaced(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'all' })}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-ink-secondary hover:text-violet-royal"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Continue Shopping</span>
        </button>

        <h1 className="mt-4 font-display text-3xl font-medium text-plum-deep md:text-4xl">
          Checkout
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Dispatched from the UK via Royal Mail. Interactive preview records orders locally without charging a card.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12" noValidate>
          {/* Left Form */}
          <div className="space-y-8 lg:col-span-7">
            <section className="rounded-xl border border-lilac-border bg-white p-6 md:p-8">
              <h2 className="font-display text-xl font-medium text-plum-deep">
                1. Delivery Details
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="co-name" className="block text-xs font-medium text-ink-secondary">
                    Full Name *
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Charlotte Davies"
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="co-email" className="block text-xs font-medium text-ink-secondary">
                    Email Address *
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.co.uk"
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-medium text-ink-secondary">
                    Phone Number
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 7700 900123"
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-address" className="block text-xs font-medium text-ink-secondary">
                    Street Address *
                  </label>
                  <input
                    id="co-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="114 Hope Street"
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="co-city" className="block text-xs font-medium text-ink-secondary">
                    City *
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="London"
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="co-postcode" className="block text-xs font-medium text-ink-secondary">
                    Postcode *
                  </label>
                  <input
                    id="co-postcode"
                    type="text"
                    required
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="ME12 1QD"
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm uppercase text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-notes" className="block text-xs font-medium text-ink-secondary">
                    Delivery Notes (Optional)
                  </label>
                  <textarea
                    id="co-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-lilac-border bg-white p-6 md:p-8">
              <h2 className="font-display text-xl font-medium text-plum-deep">
                2. Shipping Method
              </h2>
              <div className="mt-4 space-y-3">
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-lilac-border p-4 hover:border-violet-royal/50">
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === 'standard'}
                      onChange={() => setDeliveryMethod('standard')}
                      className="accent-violet-royal"
                    />
                    <span>
                      <strong className="block text-sm text-plum-deep">Royal Mail Tracked 48</strong>
                      <span className="text-xs text-ink-muted">
                        Free on orders over £{COMPANY_INFO.freeShippingThreshold}
                      </span>
                    </span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-plum-deep">
                    {totals.qualifiesForFreeShipping ? 'Free' : formatGBP(COMPANY_INFO.standardShippingFee)}
                  </span>
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-lilac-border p-4 hover:border-violet-royal/50">
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === 'express'}
                      onChange={() => setDeliveryMethod('express')}
                      className="accent-violet-royal"
                    />
                    <span>
                      <strong className="block text-sm text-plum-deep">Royal Mail Tracked 24 Express</strong>
                      <span className="text-xs text-ink-muted">Next working day dispatch</span>
                    </span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-plum-deep">
                    {formatGBP(COMPANY_INFO.expressShippingFee)}
                  </span>
                </label>
              </div>
            </section>

            <section className="rounded-xl border border-lilac-border bg-white p-6 md:p-8">
              <h2 className="font-display text-xl font-medium text-plum-deep">
                3. Payment Preference
              </h2>
              <div className="mt-4 space-y-3">
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-lilac-border p-4">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="accent-violet-royal"
                  />
                  <span>
                    <strong className="block text-sm text-plum-deep">Card / Apple Pay (Demo Mode)</strong>
                    <span className="text-xs text-ink-muted">Simulated order confirmation — no card charged</span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-lilac-border p-4">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-violet-royal"
                  />
                  <span>
                    <strong className="block text-sm text-plum-deep">Cash on Delivery</strong>
                    <span className="text-xs text-ink-muted">Pay upon Royal Mail courier arrival</span>
                  </span>
                </label>
              </div>
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-xl border border-lilac-border bg-white p-6 md:p-7">
              <h2 className="font-display text-xl font-medium text-plum-deep">Order Summary</h2>
              <ul className="mt-5 divide-y divide-lilac-border">
                {items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-3.5 py-3.5">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-14 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-plum-deep">{item.name}</p>
                      <p className="text-xs text-ink-subtle tabular-nums">Qty {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums text-plum-deep">
                      {formatGBP(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-lilac-border pt-4 text-sm">
                <div className="flex justify-between text-ink-secondary">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatGBP(totals.subtotal)}</span>
                </div>
                {totals.discountSavings > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Savings</span>
                    <span className="tabular-nums">−{formatGBP(totals.discountSavings)}</span>
                  </div>
                )}
                {totals.voucherDiscount > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Voucher ({totals.voucherCode})</span>
                    <span className="tabular-nums">−{formatGBP(totals.voucherDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink-secondary">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {totals.shippingCost === 0 ? 'Free' : formatGBP(totals.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-ink-subtle">
                  <span>Includes UK VAT (20%)</span>
                  <span className="tabular-nums">{formatGBP(totals.vatIncluded)}</span>
                </div>
                <div className="flex justify-between border-t border-lilac-border pt-3 text-lg font-semibold text-plum-deep">
                  <span>Total</span>
                  <span className="tabular-nums">{formatGBP(totals.total)}</span>
                </div>
              </div>

              {error && <p className="mt-4 text-xs font-medium text-danger">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-violet-royal py-3.5 text-sm font-semibold text-white transition-colors hover:bg-violet-hover disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                <span>{submitting ? 'Confirming Order…' : `Place Order · ${formatGBP(totals.total)}`}</span>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-subtle">
                <Truck className="h-3.5 w-3.5" />
                <span>Dispatched within 24 working hours</span>
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

interface OrderConfirmationPageProps {
  order: Order | undefined;
  onNavigate: (route: AppRoute) => void;
}

export function OrderConfirmationPage({ order, onNavigate }: OrderConfirmationPageProps) {
  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-5 pt-32 pb-28 text-center">
        <h1 className="font-display text-3xl text-plum-deep">Order not found</h1>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'all' })}
          className="mt-6 cursor-pointer rounded-md bg-violet-royal px-6 py-2.5 text-sm font-semibold text-white"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="bg-porcelain pt-28 pb-24">
      <div className="mx-auto max-w-3xl px-5 md:px-8">
        <div className="rounded-xl border border-lilac-border bg-white p-8 md:p-10">
          <div className="flex items-center gap-3 text-success">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <p className="text-sm font-semibold">Order Confirmed</p>
          </div>
          <h1 className="mt-3 font-display text-3xl font-medium text-plum-deep">
            Thank you, {order.customerName}
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Reference <strong className="tabular-nums text-plum-deep">{order.orderNumber}</strong> has been recorded and is preparing for dispatch to {order.address}, {order.city}, {order.postcode}.
          </p>

          <ul className="mt-8 divide-y divide-lilac-border border-y border-lilac-border">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center justify-between py-3.5 text-sm">
                <span>
                  <strong className="font-medium text-plum-deep">{item.name}</strong>
                  <span className="ml-2 text-xs text-ink-subtle tabular-nums">× {item.quantity}</span>
                </span>
                <span className="font-semibold tabular-nums text-plum-deep">
                  {formatGBP(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-1.5 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <span>Shipping</span>
              <span className="tabular-nums">
                {order.shippingCost === 0 ? 'Complimentary' : formatGBP(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-ink-subtle">
              <span>Includes UK VAT (20%)</span>
              <span className="tabular-nums">{formatGBP(order.vatIncluded)}</span>
            </div>
            <div className="flex justify-between pt-2 text-lg font-semibold text-plum-deep">
              <span>Total</span>
              <span className="tabular-nums">{formatGBP(order.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'all' })}
              className="cursor-pointer rounded-md bg-violet-royal px-6 py-2.5 text-sm font-semibold text-white hover:bg-violet-hover"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'admin' })}
              className="cursor-pointer rounded-md border border-lilac-border px-6 py-2.5 text-sm font-medium text-plum-deep hover:bg-whisper"
            >
              View in Store Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
