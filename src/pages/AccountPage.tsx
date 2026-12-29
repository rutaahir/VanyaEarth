import { useState, type FormEvent } from 'react';
import {
  FileText,
  Heart,
  LogOut,
  Package,
  ShieldCheck,
  User,
} from 'lucide-react';
import { COMPANY_INFO } from '../shared/catalog';
import { formatGBP, roundMoney } from '../utils/commerce';
import type { AppRoute, CustomerProfile, Order } from '../shared/types';

interface AccountPageProps {
  customer: CustomerProfile | null;
  wishlistCount: number;
  onSignIn: (customer: CustomerProfile, orders: Order[]) => void;
  onSignOut: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function AccountPage({
  customer,
  wishlistCount,
  onSignIn,
  onSignOut,
  onNavigate,
}: AccountPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);

  const performAuth = async (authEmail: string, authName: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/account/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail.trim(), name: authName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to sign in.');
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      onSignIn(data.customer, Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    void performAuth(email, name);
  };

  const handleLoadOrders = async (custEmail: string) => {
    try {
      const res = await fetch(`/api/account/orders?email=${encodeURIComponent(custEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } catch {
      // ignore
    }
  };

  if (!customer) {
    return (
      <div className="bg-porcelain pt-24 pb-24">
        <div className="mx-auto max-w-lg px-5 md:px-8">
          <div className="rounded-2xl border border-lilac-border bg-white p-8 md:p-10">
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              Client Portal
            </p>
            <h1 className="mt-2 font-display text-3xl font-medium text-plum-deep">
              Sign In to Vanya Earth
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Access your order history, download HMRC-compliant VAT invoices, and manage your
              botanical rituals.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label htmlFor="acc-name" className="block text-xs font-semibold text-plum-deep">
                  Full Name (for new accounts)
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Charlotte Davies"
                  className="mt-1.5 w-full rounded-lg border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="acc-email" className="block text-xs font-semibold text-plum-deep">
                  Email Address *
                </label>
                <input
                  id="acc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.co.uk"
                  className="mt-1.5 w-full rounded-lg border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                />
              </div>

              {error && <p className="text-xs text-rose-700">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer rounded-full bg-violet-royal px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-violet-hover disabled:opacity-60"
              >
                {loading ? 'Signing in…' : 'Sign In / Create Account'}
              </button>
            </form>

            <div className="mt-6 border-t border-lilac-border pt-5">
              <p className="text-xs text-ink-muted">
                Preview existing client orders with our sample UK account:
              </p>
              <button
                type="button"
                onClick={() => void performAuth('charlotte.davies@example.co.uk', 'Charlotte Davies')}
                className="mt-2 cursor-pointer text-xs font-semibold text-violet-royal hover:underline"
              >
                Sign in as Charlotte Davies (charlotte.davies@example.co.uk) →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-lilac-border pb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              My Account
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium text-plum-deep">
              Welcome back, {customer.name}
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">{customer.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleLoadOrders(customer.email)}
              className="cursor-pointer rounded-full border border-lilac-border bg-white px-4 py-2 text-xs font-medium text-plum-deep hover:border-violet-royal"
            >
              Refresh Orders
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lilac-border bg-white px-4 py-2 text-xs font-medium text-ink-secondary hover:text-plum-deep"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Quick cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-lilac-border bg-white p-5">
            <User className="h-5 w-5 text-violet-royal" />
            <p className="mt-3 text-sm font-semibold text-plum-deep">Account Holder</p>
            <p className="mt-1 text-xs text-ink-secondary">{customer.name}</p>
            <p className="text-xs text-ink-muted">{customer.email}</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'wishlist' })}
            className="cursor-pointer rounded-xl border border-lilac-border bg-white p-5 text-left transition-colors hover:border-violet-royal"
          >
            <Heart className="h-5 w-5 text-violet-royal" />
            <p className="mt-3 text-sm font-semibold text-plum-deep">Saved Wishlist</p>
            <p className="mt-1 text-xs text-ink-secondary">
              {wishlistCount} {wishlistCount === 1 ? 'formulation' : 'formulations'} saved
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'legal', topic: 'cancellation' })}
            className="cursor-pointer rounded-xl border border-lilac-border bg-white p-5 text-left transition-colors hover:border-violet-royal"
          >
            <ShieldCheck className="h-5 w-5 text-violet-royal" />
            <p className="mt-3 text-sm font-semibold text-plum-deep">Order Support</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Pre-dispatch cancellation & 30-day returns →
            </p>
          </button>
        </div>

        {/* Order History */}
        <div className="mt-12">
          <h2 className="font-display text-2xl font-medium text-plum-deep">Order History & VAT Invoices</h2>
          {orders.length === 0 ? (
            <div className="mt-4 rounded-xl border border-lilac-border bg-white p-8 text-center">
              <Package className="mx-auto h-7 w-7 text-ink-muted" />
              <p className="mt-3 text-sm text-ink-secondary">
                No orders found for {customer.email} yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'all' })}
                className="mt-4 cursor-pointer text-sm font-medium text-violet-royal hover:underline"
              >
                Explore The 12 Rituals →
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-lilac-border bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-lilac-border pb-4">
                    <div>
                      <p className="font-display text-lg font-medium text-plum-deep">
                        Order {order.orderNumber}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Placed {new Date(order.createdAt).toLocaleDateString('en-GB')} ·{' '}
                        {order.items.reduce((s, i) => s + i.quantity, 0)} items
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold capitalize text-plum-deep">
                        {order.status}
                      </span>
                      <span className="text-sm font-semibold text-plum-deep tabular-nums">
                        {formatGBP(order.total)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedInvoiceOrder((curr) =>
                            curr?.id === order.id ? null : order,
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lilac-border px-3 py-1.5 text-xs font-medium text-violet-royal hover:bg-mist"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {selectedInvoiceOrder?.id === order.id ? 'Hide VAT Invoice' : 'VAT Invoice'}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-ink-secondary">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex justify-between">
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span className="tabular-nums">{formatGBP(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {selectedInvoiceOrder?.id === order.id && (
                    <div className="mt-5 rounded-xl border border-lilac-border bg-porcelain p-5 text-xs text-ink-secondary">
                      <div className="flex flex-wrap justify-between gap-2 border-b border-lilac-border pb-3">
                        <div>
                          <p className="font-semibold text-plum-deep">
                            {COMPANY_INFO.legalEntity.toUpperCase()} — UK VAT INVOICE
                          </p>
                          <p>{COMPANY_INFO.address}</p>
                        </div>
                        <div className="text-right">
                          <p>Company No: {COMPANY_INFO.companyNumber}</p>
                          <p>VAT Reg: {COMPANY_INFO.vatNumber}</p>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 tabular-nums">
                        <p>
                          <strong>Net Taxable Amount:</strong>{' '}
                          {formatGBP(roundMoney(order.total - order.vatIncluded))}
                        </p>
                        <p>
                          <strong>UK VAT (20%):</strong> {formatGBP(order.vatIncluded)}
                        </p>
                        <p>
                          <strong>Gross Total Paid:</strong> {formatGBP(order.total)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
