import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Heart,
  Image as ImageIcon,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { BRAND_ASSETS, COMPANY_INFO } from '../shared/catalog';
import { computeSavingsPercent, formatGBP } from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { StudioVesselShowcase } from '../components/StudioVesselShowcase';
import type { AppRoute, Product, Review } from '../shared/types';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  reviews: Review[];
  isWishlisted: boolean;
  wishlist: string[];
  onNavigate: (route: AppRoute) => void;
  onAddToBag: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onReviewCreated: (review: Review) => void;
}

type DetailTab = 'formulation' | 'ritual' | 'shipping' | 'reviews';

export function ProductDetailPage({
  product,
  allProducts,
  reviews,
  isWishlisted,
  wishlist,
  onNavigate,
  onAddToBag,
  onBuyNow,
  onQuickView,
  onToggleWishlist,
  onReviewCreated,
}: ProductDetailPageProps) {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<DetailTab>('formulation');

  // Review submission form
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    setQty(1);
    setViewMode('photo');
    setTab('formulation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = allProducts
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);
  const savings = computeSavingsPercent(product.price, product.originalPrice);

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) {
      setReviewError('Please enter your name and review message.');
      return;
    }
    setSubmitting(true);
    setReviewError('');
    setReviewSuccess(false);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          author: author.trim(),
          location: location.trim() || 'United Kingdom',
          rating,
          title: title.trim() || 'Verified Botanical Experience',
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to submit review');
      onReviewCreated(data.review);
      setAuthor('');
      setLocation('');
      setTitle('');
      setComment('');
      setRating(5);
      setReviewSuccess(true);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
          <button type="button" onClick={() => onNavigate({ page: 'home' })} className="cursor-pointer hover:text-violet-royal">
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button type="button" onClick={() => onNavigate({ page: 'shop', category: 'all' })} className="cursor-pointer hover:text-violet-royal">
            Shop
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: product.category })}
            className="cursor-pointer hover:text-violet-royal"
          >
            {product.categoryLabel}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-plum-deep font-medium">{product.name}</span>
        </nav>

        {/* Contiguous Sticky Gallery + Purchase Module */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Showcase */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-xl border border-lilac-border bg-whisper">
              {viewMode === '3d' ? (
                <StudioVesselShowcase
                  src={
                    product.category === 'hair-care'
                      ? BRAND_ASSETS.heroSprayFilm
                      : product.category === 'face-care'
                        ? BRAND_ASSETS.heroElixirFilm
                        : BRAND_ASSETS.heroSaltFilm
                  }
                  alt={`${product.name} macro apothecary vessel study`}
                  name={product.name}
                  categoryLabel={product.categoryLabel}
                  size={product.size.split(' e ')[0]}
                  phRange={product.phRange}
                  theme="dark"
                  className="aspect-[4/3] w-full"
                />
              ) : (
                <div className="relative aspect-[4/3] w-full">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum-night/60 to-transparent p-5">
                    <p className="text-xs font-medium text-white/95">
                      {product.label} · {product.size}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Studio photo / Macro Study toggle */}
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex flex-1 sm:flex-initial cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md border px-4 py-2 text-xs font-medium transition-colors ${
                  viewMode === 'photo'
                    ? 'border-violet-royal bg-violet-royal text-white'
                    : 'border-lilac-border bg-white text-ink-secondary hover:border-violet-royal/40'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Studio Photo</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex flex-1 sm:flex-initial cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md border px-4 py-2 text-xs font-medium transition-colors ${
                  viewMode === '3d'
                    ? 'border-violet-royal bg-violet-royal text-white'
                    : 'border-lilac-border bg-white text-ink-secondary hover:border-violet-royal/40'
                }`}
              >
                <ZoomIn className="h-3.5 w-3.5 shrink-0" />
                <span>Macro Study</span>
              </button>
            </div>
          </div>

          {/* Right Purchase Module */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-ink-subtle">
              {product.ritualNumber} · {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,3vw,2.65rem)] font-semibold leading-tight text-plum-deep">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-muted tabular-nums">
              <button
                type="button"
                onClick={() => setTab('reviews')}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-plum-deep hover:text-violet-royal"
              >
                <Star className="h-3.5 w-3.5 fill-gold-bright text-gold-bright" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-ink-subtle">({product.reviewCount} reviews)</span>
              </button>
              <span aria-hidden="true">·</span>
              <span>SKU: {product.sku}</span>
            </div>

            <div className="mt-5 flex items-baseline gap-3 border-y border-lilac-border py-4 tabular-nums">
              <span className="text-3xl font-semibold text-plum-deep">
                {formatGBP(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-base text-ink-muted line-through">
                    {formatGBP(product.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-violet-royal">
                    Save {savings}%
                  </span>
                </>
              )}
              <span className="ml-auto text-xs text-ink-subtle">incl. 20% VAT</span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink-secondary md:text-base">
              {product.fullDescription}
            </p>

            {/* Key botanicals */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-plum-deep">Key botanical actives</p>
              <p className="mt-1 text-sm text-ink-subtle">
                {product.keyBotanicals.join(' · ')}
              </p>
            </div>

            {/* Qty + Actions */}
            <div className="mt-7 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-md border border-lilac-border bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-12 w-10 cursor-pointer items-center justify-center hover:bg-mist"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums text-plum-deep">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock || 10, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-12 w-10 cursor-pointer items-center justify-center hover:bg-mist"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToBag(product, qty)}
                  disabled={product.stock === 0}
                  className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-violet-royal px-6 text-sm font-semibold text-white transition-colors hover:bg-violet-hover disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="tabular-nums">
                    Add to Bag · {formatGBP(product.price * qty)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={isWishlisted}
                  className={`inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                    isWishlisted
                      ? 'border-violet-royal bg-violet-royal/10 text-violet-royal'
                      : 'border-lilac-border bg-white text-ink-muted hover:text-violet-royal'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBuyNow(product, qty)}
                disabled={product.stock === 0}
                className="h-11 w-full cursor-pointer rounded-md border border-plum-deep bg-white text-sm font-semibold text-plum-deep transition-colors hover:bg-plum-deep hover:text-white disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>

            {/* Specification summary */}
            <dl className="mt-7 divide-y divide-lilac-border border-y border-lilac-border text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-subtle">Volume / Weight</dt>
                <dd className="text-right font-medium text-plum-deep tabular-nums">{product.size}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-subtle">Alkaline Balance</dt>
                <dd className="text-right font-medium text-plum-deep tabular-nums">{product.phRange}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-subtle">Target Focus</dt>
                <dd className="text-right font-medium text-plum-deep">{product.targetConcern}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-subtle">Formula Type</dt>
                <dd className="text-right font-medium text-plum-deep">{product.formulaType}</dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2 text-xs text-ink-muted">
              <p className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-violet-royal" />
                <span>Free Royal Mail Tracked 48 delivery over £{COMPANY_INFO.freeShippingThreshold}</span>
              </p>
              <p className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-violet-royal" />
                <span>{COMPANY_INFO.guaranteeDays}-Day Ritual Satisfaction Guarantee</span>
              </p>
            </div>
          </div>
        </div>

        {/* Formulation Dossier Tabs */}
        <div className="mt-20 border-t border-lilac-border pt-12">
          <div className="flex flex-wrap gap-2 border-b border-lilac-border pb-4" role="tablist">
            {[
              { id: 'formulation' as const, label: 'Formulation & INCI' },
              { id: 'ritual' as const, label: 'The 3-Step Ritual' },
              { id: 'shipping' as const, label: 'Shipping & Packaging' },
              { id: 'reviews' as const, label: `Client Reviews (${productReviews.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`cursor-pointer whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  tab === item.id
                    ? 'bg-violet-royal text-white'
                    : 'text-ink-secondary hover:bg-mist hover:text-plum-deep'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="py-8">
            {tab === 'formulation' && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <h3 className="font-display text-xl font-medium text-plum-deep">
                    Key Benefits
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                    {product.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-royal" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <h4 className="mt-7 font-display text-lg font-medium text-plum-deep">
                    Directions of Use
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {product.directions}
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-xl font-medium text-plum-deep">
                      Full INCI Ingredients
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{product.inci}</p>
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-medium text-plum-deep">
                      Caution & Storage
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{product.caution}</p>
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-medium text-plum-deep">
                      Brand & Origin
                    </h4>
                    <p className="mt-2 text-sm text-ink-muted">{product.originNote}</p>
                  </div>
                </div>
              </div>
            )}

            {tab === 'ritual' && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {product.ritualSteps.map((step) => (
                  <div
                    key={step.step}
                    className="rounded-lg border border-lilac-border bg-white p-6"
                  >
                    <p className="text-xs font-semibold tracking-wider text-violet-royal tabular-nums">
                      Step {step.step}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-medium text-plum-deep">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'shipping' && (
              <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-ink-secondary">
                <p>
                  Orders totalling £{COMPANY_INFO.freeShippingThreshold}.00 or more qualify
                  automatically for complimentary {COMPANY_INFO.dispatchPromise} shipping across the
                  United Kingdom. Orders below £{COMPANY_INFO.freeShippingThreshold} ship at £
                  {COMPANY_INFO.standardShippingFee.toFixed(2)}.
                </p>
                <p>
                  All formulations are housed in protective, recyclable violet apothecary glass
                  cushioned with plastic-free protective paper and eligible for our{' '}
                  {COMPANY_INFO.guaranteeDays}-Day Ritual Satisfaction Guarantee.
                </p>
              </div>
            )}

            {tab === 'reviews' && (
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-7">
                  {productReviews.length === 0 ? (
                    <p className="text-sm text-ink-muted">
                      Be the first to share your experience with {product.name}.
                    </p>
                  ) : (
                    productReviews.map((rev) => (
                      <article
                        key={rev.id}
                        className="rounded-lg border border-lilac-border bg-white p-6"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5 text-gold-bright">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-current" />
                            ))}
                          </div>
                          <span className="text-xs text-ink-subtle tabular-nums">
                            {rev.createdAt}
                          </span>
                        </div>
                        <h4 className="mt-3 font-display text-lg font-medium text-plum-deep">
                          {rev.title}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                          {rev.comment}
                        </p>
                        <p className="mt-4 text-xs text-ink-subtle">
                          <strong className="text-plum-deep">{rev.author}</strong> · {rev.location}
                        </p>
                      </article>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleSubmitReview}
                  className="rounded-xl border border-lilac-border bg-white p-6 lg:col-span-5 h-fit"
                  noValidate
                >
                  <h3 className="font-display text-xl font-medium text-plum-deep">
                    Write a Review
                  </h3>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="rev-author" className="block text-xs font-medium text-ink-secondary">
                        Your Name *
                      </label>
                      <input
                        id="rev-author"
                        type="text"
                        required
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="rev-location" className="block text-xs font-medium text-ink-secondary">
                          City / Region
                        </label>
                        <input
                          id="rev-location"
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="London, UK"
                          className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="rev-rating" className="block text-xs font-medium text-ink-secondary">
                          Rating
                        </label>
                        <select
                          id="rev-rating"
                          value={rating}
                          onChange={(e) => setRating(Number(e.target.value))}
                          className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                        >
                          <option value={5}>5 Stars</option>
                          <option value={4}>4 Stars</option>
                          <option value={3}>3 Stars</option>
                          <option value={2}>2 Stars</option>
                          <option value={1}>1 Star</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="rev-title" className="block text-xs font-medium text-ink-secondary">
                        Headline
                      </label>
                      <input
                        id="rev-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Calm, luminous hydration"
                        className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="rev-comment" className="block text-xs font-medium text-ink-secondary">
                        Your Experience *
                      </label>
                      <textarea
                        id="rev-comment"
                        rows={4}
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3 py-2 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                      />
                    </div>
                    {reviewError && <p className="text-xs text-danger">{reviewError}</p>}
                    {reviewSuccess && (
                      <p className="text-xs text-success">Thank you. Your review has been published.</p>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full cursor-pointer rounded-md bg-violet-royal py-2.5 text-sm font-semibold text-white hover:bg-violet-hover disabled:opacity-60"
                    >
                      {submitting ? 'Submitting…' : 'Submit Review'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-lilac-border pt-14">
            <h2 className="font-display text-3xl font-medium text-plum-deep">
              Complete your botanical care
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isWishlisted={wishlist.includes(item.id)}
                  onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                  onAddToBag={(p) => onAddToBag(p, 1)}
                  onQuickView={onQuickView}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
