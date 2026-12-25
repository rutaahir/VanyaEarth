import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { BRAND_ASSETS, CATEGORIES, COMPANY_INFO, FAQS } from '../shared/catalog';
import { formatGBP } from '../utils/commerce';
import { CinematicHero } from '../components/CinematicHero';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { StudioVesselShowcase } from '../components/StudioVesselShowcase';
import type { AppRoute, Product, Review } from '../shared/types';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  products: Product[];
  reviews: Review[];
  wishlist: string[];
  onNavigate: (route: AppRoute) => void;
  onAddToBag: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const ATELIER_SLUGS = [
  'shampoo-smooth-and-silk-300ml',
  'face-oil-100ml',
  'bathing-salt-240g',
];

export function HomePage({
  products,
  reviews,
  wishlist,
  onNavigate,
  onAddToBag,
  onQuickView,
  onToggleWishlist,
}: HomePageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  const [atelierSlug, setAtelierSlug] = useState(ATELIER_SLUGS[1]);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id);

  const atelierProducts = ATELIER_SLUGS.map((slug) =>
    products.find((p) => p.slug === slug),
  ).filter((p): p is Product => Boolean(p));

  const activeAtelier =
    atelierProducts.find((p) => p.slug === atelierSlug) || atelierProducts[0] || products[0];

  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const topReviews = reviews.slice(0, 3);
  const currentReview = topReviews[testimonialIdx % Math.max(1, topReviews.length)];

  // GSAP ScrollTrigger restrained editorial reveals
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {

      gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="w-full">
      {/* 1. CINEMATIC RUNNING SPRAY & BOTANICAL FILM HERO */}
      <CinematicHero onNavigate={onNavigate} />

      {/* 2. BRAND PHILOSOPHY & ALKALINE STANDARD */}
      <section className="bg-porcelain py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 lg:grid-cols-12 lg:gap-16 md:px-8">
          <div data-scroll-reveal className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-lilac-border bg-whisper">
              <SafeImage
                src={BRAND_ASSETS.storyLab}
                alt="Vanya Earth British botanical formulation laboratory with violet apothecary glass and cold-pressed botanicals"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div data-scroll-reveal className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              The Alkaline Standard
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.15] text-plum-deep [text-wrap:balance]">
              Restore your equilibrium naturally alkaline
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-secondary">
              Conventional cleansers and mineral-heavy tap water frequently push scalp and skin out
              of balance. Vanya Earth buffers every botanical formula to physiological{' '}
              <strong className="font-semibold text-plum-deep">{COMPANY_INFO.phRange}</strong>,
              dissolving acidic residue gently while safeguarding natural lipid softness.
            </p>

            {/* Minimal pH Equilibrium visual bar */}
            <div className="mt-8 rounded-lg border border-lilac-border bg-white p-5">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-ink-muted">pH Equilibrium Spectrum</span>
                <span className="font-semibold text-violet-royal tabular-nums">
                  Target: 7.4–7.8 Alkaline
                </span>
              </div>
              <div className="relative mt-3 h-2.5 w-full rounded-full bg-gradient-to-r from-amber-200 via-lilac-soft to-violet-royal">
                <div
                  className="absolute top-1/2 -translate-y-1/2 h-5 w-1.5 rounded-full bg-plum-deep ring-2 ring-white"
                  style={{ left: '66%' }}
                  title="Vanya Earth physiological alkaline range (pH 7.4–7.8)"
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-ink-subtle tabular-nums">
                <span>Acidic Stress (4.5)</span>
                <span>Neutral (7.0)</span>
                <span>Vanya (7.4–7.8)</span>
                <span>Harsh Soap (9.5+)</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-lilac-border pt-6">
              <div>
                <h3 className="font-display text-base font-semibold text-plum-deep">
                  Zero Synthetic Fillers
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Strictly free from sulfates (SLS/SLES), parabens, silicones, or synthetic perfume.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-plum-deep">
                  Violet Apothecary Glass
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Light-shielding recyclable vessels preserve delicate cold-pressed botanical actives.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THREE SACRED CATEGORIES */}
      <section className="bg-whisper py-20 md:py-28 border-y border-lilac-border">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
                The 3 Disciplines
              </p>
              <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-tight text-plum-deep">
                Our botanical collections
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'all' })}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-violet-royal hover:underline"
            >
              <span>View all 12 formulations</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {CATEGORIES.map((category) => (
              <button
                key={category.slug}
                type="button"
                data-scroll-reveal
                onClick={() => onNavigate({ page: 'shop', category: category.slug })}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-lilac-border bg-plum-night text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-royal"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <SafeImage
                    src={category.image}
                    alt={`${category.name} botanical collection`}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-plum-night via-plum-night/45 to-transparent" />
                </div>

                <div className="relative flex flex-1 flex-col p-6 text-white">
                  <p className="text-xs text-gold-soft">{category.countLabel} · From £{category.startingPrice}</p>
                  <h3 className="mt-1.5 font-display text-2xl font-medium">{category.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-lilac-soft/80">
                    {category.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-white group-hover:text-gold-soft transition-colors">
                    <span>Explore {category.name}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE VESSEL ATELIER */}
      {activeAtelier && (
        <section className="bg-plum-night py-20 text-white md:py-28">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-soft uppercase">
                  Signature Vessel Atelier
                </p>
                <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-tight text-white [text-wrap:balance]">
                  Inspect our signature violet glass vessels
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-lilac-soft/80 md:text-base">
                  Switch between our three apothecary vessel architectures—pump, elixir dropper, and
                  mineral jar—in studio photography with interactive zoom inspection.
                </p>

                {/* Vessel Selector Tabs */}
                <div className="mt-7 flex flex-col gap-2.5" role="tablist" aria-label="Select signature formulation vessel">
                  {atelierProducts.map((item) => {
                    const selected = item.slug === activeAtelier.slug;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setAtelierSlug(item.slug)}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3.5 text-left transition-colors ${
                          selected
                            ? 'border-gold-soft/60 bg-violet-royal/45 text-white'
                            : 'border-white/15 bg-white/5 text-lilac-soft/80 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        <div>
                          <p className="font-display text-base font-medium">{item.name}</p>
                          <p className="mt-0.5 text-xs opacity-75">
                            {item.categoryLabel} · {item.size.split(' e ')[0]}
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-gold-soft">
                          {formatGBP(item.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected formulation details */}
                <div className="mt-7 border-t border-white/15 pt-6">
                  <p className="text-xs text-iris-light">
                    Key botanicals: {activeAtelier.keyBotanicals.join(' · ')}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onAddToBag(activeAtelier)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-plum-deep transition-colors hover:bg-lilac-soft"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>Add to Bag · {formatGBP(activeAtelier.price)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'product', slug: activeAtelier.slug })}
                      className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-gold-soft hover:underline"
                    >
                      <span>View formulation</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <StudioVesselShowcase
                  src={activeAtelier.image}
                  altViewSrc={
                    activeAtelier.category === 'hair-care'
                      ? BRAND_ASSETS.heroSprayFilm
                      : activeAtelier.category === 'face-care'
                        ? BRAND_ASSETS.heroElixirFilm
                        : BRAND_ASSETS.heroSaltFilm
                  }
                  alt={`${activeAtelier.name} in violet apothecary glass`}
                  name={activeAtelier.name}
                  categoryLabel={activeAtelier.categoryLabel}
                  size={activeAtelier.size.split(' e ')[0]}
                  phRange={activeAtelier.phRange}
                  theme="dark"
                  className="aspect-[4/3] w-full rounded-xl border border-white/15 md:aspect-[5/4]"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. FEATURED FORMULATIONS */}
      <section className="bg-porcelain py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
                Signature Formulations
              </p>
              <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-tight text-plum-deep">
                Featured botanical rituals
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'all' })}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-lilac-border bg-white px-5 py-2.5 text-sm font-medium text-plum-deep transition-colors hover:border-violet-royal hover:text-violet-royal"
            >
              <span>Explore All 12</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="featured"
                isWishlisted={wishlist.includes(product.id)}
                onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToBag={onAddToBag}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS & FAQ */}
      <section className="bg-whisper py-20 md:py-28 border-t border-lilac-border">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 px-5 lg:grid-cols-12 md:px-8">
          {/* Client Voices */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              Client Experiences
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-plum-deep">
              Rated {COMPANY_INFO.ratingDisplay} / 5.0 across the UK
            </h2>

            {currentReview && (
              <div className="mt-8 rounded-xl border border-lilac-border bg-white p-7">
                <div className="flex items-center gap-0.5 text-gold-bright" aria-label={`${currentReview.rating} out of 5 stars`}>
                  {Array.from({ length: currentReview.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <h3 className="mt-4 font-display text-xl font-medium text-plum-deep">
                  “{currentReview.title}”
                </h3>
                <blockquote className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  “{currentReview.comment}”
                </blockquote>
                <div className="mt-6 flex items-end justify-between border-t border-lilac-border pt-4">
                  <div>
                    <p className="text-sm font-semibold text-plum-deep">{currentReview.author}</p>
                    <p className="text-xs text-ink-subtle">
                      {currentReview.location} · {currentReview.productName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setTestimonialIdx((i) => (i - 1 + topReviews.length) % topReviews.length)
                      }
                      aria-label="Previous review"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-lilac-border text-plum-deep hover:bg-mist"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestimonialIdx((i) => (i + 1) % topReviews.length)}
                      aria-label="Next review"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-lilac-border text-plum-deep hover:bg-mist"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => onNavigate({ page: 'reviews' })}
              className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-violet-royal hover:underline"
            >
              <span>Read all verified reviews</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* FAQ Accordion */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              Botanical Guidance
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-plum-deep">
              Frequently asked questions
            </h2>

            <div className="mt-8 divide-y divide-lilac-border border-y border-lilac-border">
              {FAQS.slice(0, 5).map((faq) => {
                const open = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(open ? '' : faq.id)}
                      aria-expanded={open}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className="font-display text-lg font-medium text-plum-deep">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-violet-royal transition-transform duration-200 ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {open && (
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-ink-secondary">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap gap-5">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'faq' })}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-violet-royal hover:underline"
              >
                <span>View full FAQ</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-plum-deep"
              >
                <span>Contact our concierge</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
