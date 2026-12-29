import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { formatGBP } from '../utils/commerce';
import { VanyaLogo } from '../components/VanyaLogo';
import type {
  CancellationRequest,
  CategorySlug,
  Complaint,
  Inquiry,
  Order,
  OrderStatus,
  Product,
  Review,
} from '../shared/types';

interface AdminPageProps {
  products: Product[];
  reviews: Review[];
  onRefreshData: () => Promise<void>;
  onNavigateHome: () => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'reviews'
  | 'inquiries'
  | 'cancellations'
  | 'complaints';

const VALID_TABS: AdminTab[] = [
  'overview',
  'products',
  'orders',
  'reviews',
  'inquiries',
  'cancellations',
  'complaints',
];

const ADMIN_TOKEN_KEY = 'vanya_admin_token';

function getTabFromUrl(): AdminTab {
  if (typeof window === 'undefined') return 'overview';
  const t = new URLSearchParams(window.location.search).get('tab') as AdminTab | null;
  return t && VALID_TABS.includes(t) ? t : 'overview';
}

interface Summary {
  totalProducts: number;
  totalOrders: number;
  revenue: number;
  lowStock: number;
  pendingOrders: number;
  openInquiries: number;
}

const ORDER_BADGE_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  processing: 'bg-sky-50 text-sky-800 border-sky-200',
  dispatched: 'bg-mist text-violet-royal border-lilac-border',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function AdminPage({ products, reviews, onRefreshData, onNavigateHome }: AdminPageProps) {
  const [token, setToken] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>(() => getTabFromUrl());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [cancellations, setCancellations] = useState<CancellationRequest[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Form state for add / edit
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategorySlug>('hair-care');
  const [price, setPrice] = useState('24');
  const [originalPrice, setOriginalPrice] = useState('28');
  const [stock, setStock] = useState('35');
  const [size, setSize] = useState('300mL e 10.14 US FL. OZ');
  const [label, setLabel] = useState('Small Batch');
  const [shortDescription, setShortDescription] = useState('');

  const handleTabChange = (nextTab: AdminTab) => {
    setTab(nextTab);
    setSidebarOpen(false);
    setSearchQuery('');
    const url = `/admin?tab=${nextTab}`;
    if (window.location.pathname + window.location.search !== url) {
      window.history.replaceState({}, '', url);
    }
  };

  useEffect(() => {
    const onPopState = () => setTab(getTabFromUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const clearAuth = useCallback(() => {
    setAuthenticated(false);
    setToken('');
    try {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // ignore
    }
  }, []);

  const verifySession = useCallback(
    async (tok: string) => {
      if (!tok) {
        setAuthenticated(false);
        setAuthChecked(true);
        return;
      }
      try {
        const res = await fetch('/api/admin/session', {
          headers: { 'x-admin-token': tok },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setAuthenticated(true);
            setAuthChecked(true);
            return;
          }
        }
      } catch {
        // ignore
      }
      clearAuth();
      setAuthChecked(true);
    },
    [clearAuth],
  );

  useEffect(() => {
    void verifySession(token);
  }, [token, verifySession]);

  const loadAdminRecords = useCallback(
    async (tok: string) => {
      if (!tok) return;
      const headers = { 'x-admin-token': tok };
      try {
        const [ordRes, inqRes, canRes, cmpRes, sumRes] = await Promise.all([
          fetch('/api/orders', { headers }),
          fetch('/api/inquiries', { headers }),
          fetch('/api/cancellations', { headers }),
          fetch('/api/complaints', { headers }),
          fetch('/api/store-summary', { headers }),
        ]);

        if ([ordRes, inqRes, sumRes].some((r) => r.status === 401)) {
          clearAuth();
          return;
        }

        if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
        if (inqRes.ok) setInquiries((await inqRes.json()).inquiries || []);
        if (canRes.ok) setCancellations((await canRes.json()).cancellations || []);
        if (cmpRes.ok) setComplaints((await cmpRes.json()).complaints || []);
        if (sumRes.ok) setSummary(await sumRes.json());
      } catch {
        // handled silently
      }
    },
    [clearAuth],
  );

  useEffect(() => {
    if (authenticated && token) {
      void loadAdminRecords(token);
    }
  }, [authenticated, token, loadAdminRecords]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessCode.trim()) {
      setAuthError('Please enter your admin access code.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: accessCode.trim() }),
      });
      const rawText = await res.text();
      let data: { token?: string; error?: string } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as { token?: string; error?: string };
        } catch {
          throw new Error(
            res.ok
              ? 'Invalid server response.'
              : `Server returned ${res.status}. Please restart the dev server (npm run dev).`,
          );
        }
      }
      if (!res.ok || !data.token) {
        throw new Error(
          data.error ||
            (res.status === 404
              ? 'Admin login endpoint not found — please restart the server (npm run dev).'
              : 'Invalid access code.'),
        );
      }
      try {
        window.sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      } catch {
        // ignore
      }
      setToken(data.token);
      setAuthenticated(true);
      setAccessCode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'x-admin-token': token },
      });
    } catch {
      // ignore
    }
    clearAuth();
  };

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setShowAdd(false);
    setName(p.name);
    setCategory(p.category);
    setPrice(String(p.price));
    setOriginalPrice(String(p.originalPrice));
    setStock(String(p.stock));
    setSize(p.size);
    setLabel(p.label);
    setShortDescription(p.shortDescription);
    if (tab !== 'products') handleTabChange('products');
  };

  const openCreate = () => {
    setEditing(null);
    setShowAdd(true);
    setName('');
    setCategory('hair-care');
    setPrice('24');
    setOriginalPrice('28');
    setStock('30');
    setSize('300mL e 10.14 US FL. OZ');
    setLabel('New Formulation');
    setShortDescription('');
    if (tab !== 'products') handleTabChange('products');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || Number(price) <= 0) return;

    const headers = {
      'Content-Type': 'application/json',
      'x-admin-token': token,
    };

    if (editing) {
      const res = await fetch(`/api/products/${editing.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          name: name.trim(),
          price: Number(price),
          originalPrice: Number(originalPrice),
          stock: Number(stock),
          size: size.trim(),
          label: label.trim(),
          shortDescription: shortDescription.trim(),
        }),
      });
      if (res.status === 401) return clearAuth();
      if (res.ok) {
        setEditing(null);
        await onRefreshData();
        await loadAdminRecords(token);
        flash('Product updated.');
      }
    } else {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: name.trim(),
          category,
          price: Number(price),
          originalPrice: Number(originalPrice),
          stock: Number(stock),
          size: size.trim(),
          label: label.trim(),
          shortDescription: shortDescription.trim() || 'Physiological alkaline botanical formulation.',
        }),
      });
      if (res.status === 401) return clearAuth();
      if (res.ok) {
        setShowAdd(false);
        await onRefreshData();
        await loadAdminRecords(token);
        flash('New formulation added to catalog.');
      }
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token },
    });
    if (res.status === 401) return clearAuth();
    if (res.ok) {
      await onRefreshData();
      await loadAdminRecords(token);
      flash('Formulation removed.');
    }
  };

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': token,
      },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) return clearAuth();
    if (res.ok) {
      await loadAdminRecords(token);
      flash(`Order status updated to ${status}.`);
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/reviews/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token },
    });
    if (res.status === 401) return clearAuth();
    if (res.ok) {
      await onRefreshData();
      await loadAdminRecords(token);
      flash('Review removed.');
    }
  };

  const handleInquiryStatus = async (id: string, status: Inquiry['status']) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': token,
      },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) return clearAuth();
    if (res.ok) {
      await loadAdminRecords(token);
      flash('Inquiry updated.');
    }
  };

  const handleComplaintStatus = async (id: string, status: Complaint['status']) => {
    const res = await fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': token,
      },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) return clearAuth();
    if (res.ok) {
      await loadAdminRecords(token);
      flash('Complaint status updated.');
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-porcelain px-5">
        <p className="text-sm text-ink-muted">Verifying admin session…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-porcelain px-5 py-12">
        <div className="mb-8">
          <VanyaLogo variant="dark" size="lg" />
        </div>
        <div className="w-full max-w-md rounded-2xl border border-lilac-border bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-mist text-violet-royal">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-5 text-center text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
            Store Management
          </p>
          <h1 className="mt-2 text-center font-display text-3xl font-medium text-plum-deep">
            Admin Console Access
          </h1>
          <p className="mt-2 text-center text-sm text-ink-secondary">
            Enter your 4-digit store management access code to manage formulations, orders,
            reviews, and client requests.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-code" className="block text-xs font-semibold text-plum-deep">
                Access Code
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-code"
                  type={showCode ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus
                  value={accessCode}
                  onChange={(e) => {
                    setAccessCode(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  placeholder="Enter 4-digit code"
                  className="w-full rounded-lg border border-lilac-border bg-porcelain px-4 py-3 pr-11 text-center font-mono text-lg tracking-[0.35em] text-plum-deep placeholder:text-xs placeholder:tracking-normal focus:border-violet-royal focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((v) => !v)}
                  aria-label={showCode ? 'Hide access code' : 'Show access code'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-ink-muted hover:text-plum-deep"
                >
                  {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="rounded-lg bg-rose-50 px-3.5 py-2 text-center text-xs font-medium text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full cursor-pointer rounded-full bg-violet-royal py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-hover disabled:opacity-60"
            >
              {authLoading ? 'Verifying…' : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
        <button
          type="button"
          onClick={onNavigateHome}
          className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-plum-deep"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Vanya Earth Storefront</span>
        </button>
      </div>
    );
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredProducts = q
    ? products.filter((p) =>
        [p.name, p.sku, p.categoryLabel, p.label].join(' ').toLowerCase().includes(q),
      )
    : products;
  const filteredOrders = q
    ? orders.filter((o) =>
        [o.orderNumber, o.customerName, o.email, o.postcode, o.status]
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
    : orders;

  const lowStockProducts = products.filter((p) => p.stock < 35);

  const navSections: {
    group: string;
    items: { id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }[];
  }[] = [
    {
      group: 'Executive',
      items: [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }],
    },
    {
      group: 'Storefront',
      items: [
        { id: 'products', label: 'Catalog Formulations', icon: Package, badge: products.length },
        { id: 'orders', label: 'Orders & Dispatch', icon: ShoppingBag, badge: orders.length },
      ],
    },
    {
      group: 'Client Care',
      items: [
        { id: 'reviews', label: 'Client Reviews', icon: Star, badge: reviews.length },
        { id: 'inquiries', label: 'Concierge Inquiries', icon: Mail, badge: inquiries.length },
        { id: 'cancellations', label: 'Cancellations', icon: Ban, badge: cancellations.length },
        { id: 'complaints', label: 'Complaints', icon: AlertTriangle, badge: complaints.length },
      ],
    },
  ];

  const tabTitleMap: Record<AdminTab, string> = {
    overview: 'Executive Overview',
    products: 'Catalog Formulations',
    orders: 'Orders & Dispatch',
    reviews: 'Client Reviews',
    inquiries: 'Concierge Inquiries',
    cancellations: 'Cancellation Requests',
    complaints: 'Formal Complaints',
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-5 text-lilac-soft">
      <div>
        <div className="border-b border-white/10 pb-5">
          <VanyaLogo variant="light" />
          <p className="mt-2 inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-gold-soft uppercase">
            Store Admin Console
          </p>
        </div>

        <nav aria-label="Admin sidebar navigation" className="mt-6 space-y-6">
          {navSections.map((section) => (
            <div key={section.group}>
              <p className="px-3 text-[10px] font-semibold tracking-[0.16em] text-lilac-soft/50 uppercase">
                {section.group}
              </p>
              <ul className="mt-2 space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleTabChange(item.id)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                          active
                            ? 'bg-violet-royal text-white shadow-sm'
                            : 'text-lilac-soft/80 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                              active
                                ? 'bg-white/20 text-white'
                                : 'bg-white/10 text-lilac-soft/80'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-lilac-soft/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Storefront</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-amber-200/90 transition-colors hover:bg-white/10 hover:text-amber-100"
        >
          <LogOut className="h-4 w-4" />
          <span>Lock Admin Console</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-porcelain lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-72 lg:shrink-0 bg-plum-night min-h-screen">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-plum-night/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 h-full w-72 bg-plum-night shadow-2xl overflow-y-auto">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin menu"
                className="absolute right-4 top-4 cursor-pointer rounded-full p-1.5 text-lilac-soft hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
              {renderSidebarContent()}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="min-w-0 flex-1 px-5 py-8 md:px-8 lg:px-10">
          {/* Top Bar */}
          <div className="flex flex-col justify-between gap-4 border-b border-lilac-border pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin sidebar"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-lilac-border bg-white text-plum-deep lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-violet-royal uppercase">
                  Admin Console / {tabTitleMap[tab]}
                </p>
                <h1 className="mt-1 font-display text-2xl font-medium text-plum-deep md:text-3xl">
                  {tabTitleMap[tab]}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {(tab === 'products' || tab === 'orders') && (
                <div className="relative w-full sm:w-60">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={tab === 'products' ? 'Search SKU or product…' : 'Search order or client…'}
                    className="w-full rounded-lg border border-lilac-border bg-white py-2 pl-9 pr-3 text-xs text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
              )}
              <button
                type="button"
                onClick={() => void loadAdminRecords(token)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-lilac-border bg-white px-3.5 py-2 text-xs font-medium text-plum-deep hover:border-violet-royal"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </button>
              {(tab === 'products' || tab === 'overview') && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-violet-royal px-4 py-2 text-xs font-semibold text-white hover:bg-violet-hover"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Formulation</span>
                </button>
              )}
            </div>
          </div>

          {feedback && (
            <div className="mt-5 rounded-lg border border-violet-royal/30 bg-whisper px-4 py-2.5 text-sm text-plum-deep">
              {feedback}
            </div>
          )}

          {/* KPI Strip */}
          <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <div className="rounded-xl border border-lilac-border bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-subtle">Catalog Formulations</p>
                <Package className="h-4 w-4 text-violet-royal" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-plum-deep">
                {summary?.totalProducts ?? products.length}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {summary?.lowStock ?? lowStockProducts.length} below 30 units
              </p>
            </div>
            <div className="rounded-xl border border-lilac-border bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-subtle">Orders Recorded</p>
                <ShoppingBag className="h-4 w-4 text-violet-royal" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-plum-deep">
                {summary?.totalOrders ?? orders.length}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {summary?.pendingOrders ?? orders.filter((o) => o.status === 'pending').length}{' '}
                awaiting dispatch
              </p>
            </div>
            <div className="rounded-xl border border-lilac-border bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-subtle">Gross Revenue</p>
                <span className="text-xs font-semibold text-violet-royal">GBP</span>
              </div>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-violet-royal">
                {formatGBP(summary?.revenue ?? 0)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Includes 20% UK VAT</p>
            </div>
            <div className="rounded-xl border border-lilac-border bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-subtle">Client Care Queue</p>
                <Mail className="h-4 w-4 text-violet-royal" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-plum-deep">
                {summary?.openInquiries ?? inquiries.filter((i) => i.status === 'new').length}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {cancellations.length} cancellations · {complaints.length} complaints
              </p>
            </div>
          </div>

          {/* Overview Dashboard */}
          {tab === 'overview' && (
            <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="rounded-xl border border-lilac-border bg-white p-6 xl:col-span-7">
                <div className="flex items-center justify-between border-b border-lilac-border pb-4">
                  <h2 className="font-display text-xl font-medium text-plum-deep">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => handleTabChange('orders')}
                    className="cursor-pointer text-xs font-semibold text-violet-royal hover:underline"
                  >
                    View all orders →
                  </button>
                </div>
                <div className="mt-4 divide-y divide-lilac-border">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-plum-deep">
                          {order.orderNumber} · {order.customerName}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                          {new Date(order.createdAt).toLocaleDateString('en-GB')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${ORDER_BADGE_STYLES[order.status]}`}
                        >
                          {order.status}
                        </span>
                        <span className="font-semibold tabular-nums text-plum-deep">
                          {formatGBP(order.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-lilac-border bg-white p-6 xl:col-span-5">
                <div className="flex items-center justify-between border-b border-lilac-border pb-4">
                  <h2 className="font-display text-xl font-medium text-plum-deep">
                    Inventory Watchlist
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleTabChange('products')}
                    className="cursor-pointer text-xs font-semibold text-violet-royal hover:underline"
                  >
                    Manage catalog →
                  </button>
                </div>
                <div className="mt-4 divide-y divide-lilac-border">
                  {lowStockProducts.length === 0 ? (
                    <p className="py-6 text-sm text-ink-muted">
                      All formulations are well-stocked (35+ units).
                    </p>
                  ) : (
                    lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-plum-deep">{p.name}</p>
                          <p className="text-xs text-ink-muted">{p.sku}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-800">
                            {p.stock} left
                          </span>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="cursor-pointer text-xs font-medium text-violet-royal hover:underline"
                          >
                            Restock
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Add / Edit Product Panel */}
          {(showAdd || editing) && tab === 'products' && (
            <form
              onSubmit={handleSaveProduct}
              className="mt-6 rounded-xl border border-lilac-border bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-medium text-plum-deep">
                  {editing ? `Edit ${editing.name}` : 'Add New Formulation'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setShowAdd(false);
                  }}
                  aria-label="Close form"
                  className="cursor-pointer p-1 text-ink-muted hover:text-plum-deep"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-ink-secondary">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep"
                  />
                </div>
                {!editing && (
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CategorySlug)}
                      className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep"
                    >
                      <option value="hair-care">Hair Care</option>
                      <option value="face-care">Face Care</option>
                      <option value="body-wellness">Body & Wellness</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-ink-secondary">Label</label>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary">Price (£)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm tabular-nums text-plum-deep"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary">
                    Original Price (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm tabular-nums text-plum-deep"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary">Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm tabular-nums text-plum-deep"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary">Size</label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <label className="block text-xs font-medium text-ink-secondary">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep"
                  />
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="submit"
                  className="cursor-pointer rounded-md bg-violet-royal px-5 py-2 text-sm font-semibold text-white hover:bg-violet-hover"
                >
                  {editing ? 'Save Changes' : 'Create Product'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setShowAdd(false);
                  }}
                  className="cursor-pointer rounded-md border border-lilac-border px-4 py-2 text-sm text-ink-secondary hover:bg-whisper"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Tab Tables */}
          {tab !== 'overview' && (
            <div className="mt-6 overflow-x-auto rounded-xl border border-lilac-border bg-white">
              {tab === 'products' && (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3.5 font-medium">SKU</th>
                      <th className="px-4 py-3.5 font-medium">Formulation</th>
                      <th className="px-4 py-3.5 font-medium">Category</th>
                      <th className="px-4 py-3.5 font-medium">Price</th>
                      <th className="px-4 py-3.5 font-medium">Stock</th>
                      <th className="px-4 py-3.5 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lilac-border">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-porcelain/60">
                        <td className="px-4 py-3 text-xs text-ink-subtle tabular-nums">{p.sku}</td>
                        <td className="px-4 py-3 font-medium text-plum-deep">{p.name}</td>
                        <td className="px-4 py-3 text-ink-secondary">{p.categoryLabel}</td>
                        <td className="px-4 py-3 tabular-nums text-plum-deep">
                          {formatGBP(p.price)}
                          {p.originalPrice > p.price && (
                            <span className="ml-1.5 text-xs text-ink-muted line-through">
                              {formatGBP(p.originalPrice)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <span
                            className={
                              p.stock < 30 ? 'font-semibold text-amber-700' : 'text-ink-secondary'
                            }
                          >
                            {p.stock}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            aria-label={`Edit ${p.name}`}
                            className="mr-2 cursor-pointer rounded p-1.5 text-violet-royal hover:bg-mist"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="cursor-pointer rounded p-1.5 text-danger hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {tab === 'orders' && (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3.5 font-medium">Order</th>
                      <th className="px-4 py-3.5 font-medium">Customer</th>
                      <th className="px-4 py-3.5 font-medium">Items</th>
                      <th className="px-4 py-3.5 font-medium">Total</th>
                      <th className="px-4 py-3.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lilac-border">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-sm text-ink-muted">
                          No orders match your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => {
                        const isExpanded = expandedOrderId === order.id;
                        return (
                          <tr key={order.id} className="hover:bg-porcelain/60">
                            <td className="px-4 py-3 align-top">
                              <button
                                type="button"
                                onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                                className="cursor-pointer font-semibold tabular-nums text-violet-royal hover:underline"
                              >
                                {order.orderNumber}
                              </button>
                              <p className="text-[11px] text-ink-muted">
                                {new Date(order.createdAt).toLocaleDateString('en-GB')}
                              </p>
                            </td>
                            <td className="px-4 py-3 align-top">
                              <p className="font-medium text-plum-deep">{order.customerName}</p>
                              <p className="text-xs text-ink-subtle">{order.email}</p>
                              {isExpanded && (
                                <p className="mt-1 text-xs text-ink-muted">
                                  {order.address}, {order.city}, {order.postcode}
                                  {order.phone ? ` · ${order.phone}` : ''}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3 align-top text-xs text-ink-secondary">
                              <p>
                                {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                              </p>
                              {isExpanded && (
                                <p className="mt-1 text-[11px] text-ink-muted">
                                  Payment: {order.paymentMethod} · VAT incl:{' '}
                                  {formatGBP(order.vatIncluded)}
                                  {order.voucherCode ? ` · Voucher: ${order.voucherCode}` : ''}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3 align-top font-semibold tabular-nums text-plum-deep">
                              {formatGBP(order.total)}
                            </td>
                            <td className="px-4 py-3 align-top">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleOrderStatus(order.id, e.target.value as OrderStatus)
                                }
                                aria-label={`Order status for ${order.orderNumber}`}
                                className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${ORDER_BADGE_STYLES[order.status]}`}
                              >
                                <option value="pending">pending</option>
                                <option value="processing">processing</option>
                                <option value="dispatched">dispatched</option>
                                <option value="delivered">delivered</option>
                                <option value="cancelled">cancelled</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}

              {tab === 'reviews' && (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3.5 font-medium">Product</th>
                      <th className="px-4 py-3.5 font-medium">Author</th>
                      <th className="px-4 py-3.5 font-medium">Rating</th>
                      <th className="px-4 py-3.5 font-medium">Comment</th>
                      <th className="px-4 py-3.5 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lilac-border">
                    {reviews.map((rev) => (
                      <tr key={rev.id}>
                        <td className="px-4 py-3 font-medium text-plum-deep">{rev.productName}</td>
                        <td className="px-4 py-3 text-ink-secondary">{rev.author}</td>
                        <td className="px-4 py-3 tabular-nums">{rev.rating} / 5</td>
                        <td className="px-4 py-3 max-w-md truncate text-ink-muted">
                          {rev.comment}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            aria-label={`Delete review by ${rev.author}`}
                            className="cursor-pointer rounded p-1.5 text-danger hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {tab === 'inquiries' && (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3.5 font-medium">From</th>
                      <th className="px-4 py-3.5 font-medium">Subject</th>
                      <th className="px-4 py-3.5 font-medium">Message</th>
                      <th className="px-4 py-3.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lilac-border">
                    {inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-plum-deep">{inq.name}</p>
                          <p className="text-xs text-ink-subtle">{inq.email}</p>
                          {inq.phone && <p className="text-xs text-ink-muted">{inq.phone}</p>}
                        </td>
                        <td className="px-4 py-3 text-ink-secondary">{inq.subject}</td>
                        <td className="px-4 py-3 max-w-md text-xs text-ink-muted">{inq.message}</td>
                        <td className="px-4 py-3">
                          <select
                            value={inq.status}
                            onChange={(e) =>
                              handleInquiryStatus(inq.id, e.target.value as Inquiry['status'])
                            }
                            aria-label={`Inquiry status for ${inq.name}`}
                            className="rounded-md border border-lilac-border bg-porcelain px-2.5 py-1.5 text-xs font-medium capitalize text-plum-deep"
                          >
                            <option value="new">new</option>
                            <option value="replied">replied</option>
                            <option value="resolved">resolved</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {tab === 'cancellations' && (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3.5 font-medium">Order Ref</th>
                      <th className="px-4 py-3.5 font-medium">Reason</th>
                      <th className="px-4 py-3.5 font-medium">Status</th>
                      <th className="px-4 py-3.5 font-medium">Requested</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lilac-border">
                    {cancellations.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-10 text-center text-sm text-ink-muted">
                          No cancellation requests recorded.
                        </td>
                      </tr>
                    ) : (
                      cancellations.map((c) => (
                        <tr key={c.id}>
                          <td className="px-4 py-3 font-semibold tabular-nums text-plum-deep">
                            {c.orderNumber}
                          </td>
                          <td className="px-4 py-3 text-ink-secondary">{c.reason}</td>
                          <td className="px-4 py-3 capitalize">
                            <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-plum-deep">
                              {c.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-ink-muted">
                            {new Date(c.createdAt).toLocaleDateString('en-GB')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === 'complaints' && (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3.5 font-medium">Subject</th>
                      <th className="px-4 py-3.5 font-medium">Order Ref</th>
                      <th className="px-4 py-3.5 font-medium">Description</th>
                      <th className="px-4 py-3.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lilac-border">
                    {complaints.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-10 text-center text-sm text-ink-muted">
                          No formal complaints recorded.
                        </td>
                      </tr>
                    ) : (
                      complaints.map((cmp) => (
                        <tr key={cmp.id}>
                          <td className="px-4 py-3 font-medium text-plum-deep">{cmp.subject}</td>
                          <td className="px-4 py-3 text-xs tabular-nums text-ink-secondary">
                            {cmp.orderNumber || '—'}
                          </td>
                          <td className="px-4 py-3 max-w-md text-xs text-ink-muted">
                            {cmp.description}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={cmp.status}
                              onChange={(e) =>
                                handleComplaintStatus(
                                  cmp.id,
                                  e.target.value as Complaint['status'],
                                )
                              }
                              aria-label={`Complaint status for ${cmp.subject}`}
                              className="rounded-md border border-lilac-border bg-porcelain px-2.5 py-1.5 text-xs font-medium capitalize text-plum-deep"
                            >
                              <option value="acknowledged">acknowledged</option>
                              <option value="investigating">investigating</option>
                              <option value="resolved">resolved</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
