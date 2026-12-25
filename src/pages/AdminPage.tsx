import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { formatGBP } from '../utils/commerce';
import type { CategorySlug, Inquiry, Order, OrderStatus, Product, Review } from '../shared/types';

interface AdminPageProps {
  products: Product[];
  reviews: Review[];
  onRefreshData: () => Promise<void>;
}

type AdminTab = 'products' | 'orders' | 'reviews' | 'inquiries';

interface Summary {
  totalProducts: number;
  totalOrders: number;
  revenue: number;
  lowStock: number;
  pendingOrders: number;
  openInquiries: number;
}

export function AdminPage({ products, reviews, onRefreshData }: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('products');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Form state for add / edit
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategorySlug>('hair-care');
  const [price, setPrice] = useState('24');
  const [originalPrice, setOriginalPrice] = useState('28');
  const [stock, setStock] = useState('35');
  const [size, setSize] = useState('300mL e 10.14 US FL. OZ');
  const [label, setLabel] = useState('Small Batch');
  const [shortDescription, setShortDescription] = useState('');

  const loadAdminRecords = async () => {
    try {
      const [ordRes, inqRes, sumRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/inquiries'),
        fetch('/api/store-summary'),
      ]);
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
      if (inqRes.ok) {
        const d = await inqRes.json();
        setInquiries(d.inquiries || []);
      }
      if (sumRes.ok) {
        setSummary(await sumRes.json());
      }
    } catch {
      // handled silently with empty fallback
    }
  };

  useEffect(() => {
    void loadAdminRecords();
  }, []);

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
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || Number(price) <= 0) return;

    if (editing) {
      const res = await fetch(`/api/products/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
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
      if (res.ok) {
        setEditing(null);
        await onRefreshData();
        await loadAdminRecords();
        flash('Product updated.');
      }
    } else {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
      if (res.ok) {
        setShowAdd(false);
        await onRefreshData();
        await loadAdminRecords();
        flash('New formulation added to catalog.');
      }
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshData();
      await loadAdminRecords();
      flash('Formulation removed.');
    }
  };

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAdminRecords();
      flash(`Order status updated to ${status}.`);
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshData();
      await loadAdminRecords();
      flash('Review removed.');
    }
  };

  const handleInquiryStatus = async (id: string, status: Inquiry['status']) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAdminRecords();
      flash('Inquiry updated.');
    }
  };

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              Store Management
            </p>
            <h1 className="mt-2 font-display text-3xl font-medium text-plum-deep md:text-4xl">
              Vanya Earth Admin Console
            </h1>
          </div>
          {tab === 'products' && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-violet-royal px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-hover"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
          )}
        </div>

        {feedback && (
          <div className="mt-5 rounded-md border border-violet-royal/30 bg-whisper px-4 py-2.5 text-sm text-plum-deep">
            {feedback}
          </div>
        )}

        {/* KPI row */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg border border-lilac-border bg-white p-5">
            <p className="text-xs text-ink-subtle">Catalog Formulations</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-plum-deep">
              {summary?.totalProducts ?? products.length}
            </p>
          </div>
          <div className="rounded-lg border border-lilac-border bg-white p-5">
            <p className="text-xs text-ink-subtle">Orders Recorded</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-plum-deep">
              {summary?.totalOrders ?? orders.length}
            </p>
          </div>
          <div className="rounded-lg border border-lilac-border bg-white p-5">
            <p className="text-xs text-ink-subtle">Gross Order Revenue</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-violet-royal">
              {formatGBP(summary?.revenue ?? 0)}
            </p>
          </div>
          <div className="rounded-lg border border-lilac-border bg-white p-5">
            <p className="text-xs text-ink-subtle">Open Concierge Inquiries</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-plum-deep">
              {summary?.openInquiries ?? inquiries.filter((i) => i.status === 'new').length}
            </p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-8 flex flex-wrap gap-1.5 rounded-lg bg-whisper p-1 w-fit" role="tablist">
          {(
            [
              { id: 'products', label: `Products (${products.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`cursor-pointer whitespace-nowrap rounded-md px-4 py-2 text-xs font-medium transition-colors ${
                tab === item.id
                  ? 'bg-violet-royal text-white'
                  : 'text-ink-secondary hover:text-plum-deep'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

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
                <label className="block text-xs font-medium text-ink-secondary">Product Name</label>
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
                <label className="block text-xs font-medium text-ink-secondary">Original Price (£)</label>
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
                <label className="block text-xs font-medium text-ink-secondary">Short Description</label>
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
        <div className="mt-6 overflow-x-auto rounded-xl border border-lilac-border bg-white">
          {tab === 'products' && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                <tr>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Formulation</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lilac-border">
                {products.map((p) => (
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
                    <td className="px-4 py-3 tabular-nums text-ink-secondary">{p.stock}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.name}`}
                        className="mr-2 cursor-pointer p-1.5 text-violet-royal hover:bg-mist rounded"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="cursor-pointer p-1.5 text-danger hover:bg-red-50 rounded"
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
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lilac-border">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-semibold tabular-nums text-plum-deep">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-plum-deep">{order.customerName}</p>
                      <p className="text-xs text-ink-subtle">{order.city}, {order.postcode}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-plum-deep">
                      {formatGBP(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order.id, e.target.value as OrderStatus)}
                        aria-label={`Order status for ${order.orderNumber}`}
                        className="rounded-md border border-lilac-border bg-porcelain px-2.5 py-1.5 text-xs font-medium capitalize text-plum-deep"
                      >
                        <option value="pending">pending</option>
                        <option value="processing">processing</option>
                        <option value="dispatched">dispatched</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'reviews' && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-lilac-border bg-whisper text-xs text-ink-subtle">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Author</th>
                  <th className="px-4 py-3 font-medium">Rating</th>
                  <th className="px-4 py-3 font-medium">Comment</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lilac-border">
                {reviews.map((rev) => (
                  <tr key={rev.id}>
                    <td className="px-4 py-3 font-medium text-plum-deep">{rev.productName}</td>
                    <td className="px-4 py-3 text-ink-secondary">{rev.author}</td>
                    <td className="px-4 py-3 tabular-nums">{rev.rating} / 5</td>
                    <td className="px-4 py-3 max-w-md truncate text-ink-muted">{rev.comment}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        aria-label={`Delete review by ${rev.author}`}
                        className="cursor-pointer p-1.5 text-danger hover:bg-red-50 rounded"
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
                  <th className="px-4 py-3 font-medium">From</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lilac-border">
                {inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-plum-deep">{inq.name}</p>
                      <p className="text-xs text-ink-subtle">{inq.email}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{inq.subject}</td>
                    <td className="px-4 py-3 max-w-md text-xs text-ink-muted">{inq.message}</td>
                    <td className="px-4 py-3">
                      <select
                        value={inq.status}
                        onChange={(e) => handleInquiryStatus(inq.id, e.target.value as Inquiry['status'])}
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
        </div>
      </div>
    </div>
  );
}
