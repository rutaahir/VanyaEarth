import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Heart, Mail, MapPin, Star } from 'lucide-react';
import { BRAND_ASSETS, COMPANY_INFO, FAQS, LEGAL_DOCUMENTS } from '../shared/catalog';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import type { AppRoute, LegalSlug, Product, Review } from '../shared/types';

export function AboutPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  return (
    <div className="bg-porcelain pt-24 pb-24">
      <section className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
            About Vanya Earth
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-tight text-plum-deep">
            An independent botanical house rooted in physiological equilibrium
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-secondary">
            Operated by {COMPANY_INFO.legalEntity} in Kent, United Kingdom, Vanya Earth curates 12
            disciplined formulations spanning hair care, face care, and restorative body wellness.
            Every bottle is buffered to physiological alkaline {COMPANY_INFO.phRange} to counteract
            the harsh mineral stress of modern tap water.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-xl border border-lilac-border bg-whisper">
          <SafeImage
            src={BRAND_ASSETS.storyLab}
            alt="Vanya Earth formulation atelier"
            className="aspect-[16/8] w-full object-cover"
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-lilac-border pt-12 md:grid-cols-3">
          <div>
            <p className="font-display text-3xl font-semibold text-violet-royal tabular-nums">12</p>
            <h2 className="mt-2 font-display text-xl font-medium text-plum-deep">
              Curated Formulations
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Five hair care rituals, three face care essentials, and four body & wellness
              preparations—nothing redundant, every ingredient intentional.
            </p>
          </div>
          <div>
            <p className="font-display text-3xl font-semibold text-violet-royal tabular-nums">
              7.4–7.8
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-plum-deep">
              Physiological Alkaline pH
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Buffered specifically to harmonize scalp, face, and skin exposed to hard UK tap water
              and daily environmental stressors.
            </p>
          </div>
          <div>
            <p className="font-display text-3xl font-semibold text-violet-royal tabular-nums">0%</p>
            <h2 className="mt-2 font-display text-xl font-medium text-plum-deep">
              Harsh Synthetic Fillers
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Strictly free from sulfates (SLS/SLES), parabens, silicones, mineral oils, and
              synthetic fragrances. Always vegan and cruelty-free.
            </p>
          </div>
        </div>

        <div className="mt-14 rounded-xl border border-lilac-border bg-white p-8 md:p-10">
          <h2 className="font-display text-2xl font-medium text-plum-deep">Corporate Identity</h2>
          <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-ink-subtle">Legal Entity</dt>
              <dd className="mt-1 font-medium text-plum-deep">{COMPANY_INFO.legalEntity}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Company Registration</dt>
              <dd className="mt-1 font-medium text-plum-deep tabular-nums">{COMPANY_INFO.companyNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">VAT Number</dt>
              <dd className="mt-1 font-medium text-plum-deep tabular-nums">{COMPANY_INFO.vatNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Registered Address</dt>
              <dd className="mt-1 font-medium text-plum-deep">{COMPANY_INFO.address}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'all' })}
            className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-md bg-violet-royal px-6 py-2.5 text-sm font-semibold text-white hover:bg-violet-hover"
          >
            <span>Explore The 12 Rituals</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

export function OurStoryPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const chapters = [
    {
      num: '01',
      title: 'The Question of Hard Water',
      body: 'Vanya Earth began with a quiet observation: even pure plant cleansers falter when paired with mineral-heavy urban tap water. Scalp tightness, dull strands, and sensitive skin barriers were rarely solved by heavier silicones or harsher acids.',
      image: BRAND_ASSETS.hairCare,
    },
    {
      num: '02',
      title: 'Ancient Botanical Wisdom Meets Alkaline Balance',
      body: 'Drawing on revered botanicals—amla, mango leaf, holy basil, centella asiatica, white waterlily, and French lavender—we crafted a disciplined suite of 12 rituals calibrated to physiological alkaline pH 7.4–7.8.',
      image: BRAND_ASSETS.faceCare,
    },
    {
      num: '03',
      title: 'Preserved in Light-Shielding Violet Glass',
      body: 'Delicate cold-pressed oils and plant enzymes degrade under bright bathroom lighting. Every Vanya Earth vessel is housed in deep royal violet apothecary glass to protect potency and honor tactile ritual.',
      image: BRAND_ASSETS.bodyWellness,
    },
  ];

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <section className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
            Our Botanical Story
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-tight text-plum-deep">
            Crafted slowly for quiet daily sanctuary
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-secondary">
            Instead of launching dozens of fleeting trends, Vanya Earth chose restraint: twelve
            enduring formulations designed to work in harmony from scalp to toe.
          </p>
        </div>

        <div className="mt-16 space-y-20">
          {chapters.map((chapter, idx) => (
            <div
              key={chapter.num}
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
            >
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="overflow-hidden rounded-xl border border-lilac-border bg-whisper">
                  <SafeImage
                    src={chapter.image}
                    alt={chapter.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <p className="text-xs font-semibold tracking-wider text-violet-royal tabular-nums">
                  Chapter {chapter.num}
                </p>
                <h2 className="mt-2 font-display text-3xl font-medium text-plum-deep">
                  {chapter.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                  {chapter.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 rounded-xl bg-plum-night p-10 text-center text-white md:p-14">
          <h2 className="font-display text-3xl font-medium">Begin your alkaline ritual</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-lilac-soft/85 md:text-base">
            Complimentary Royal Mail Tracked 48 delivery on UK orders over £
            {COMPANY_INFO.freeShippingThreshold}.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'all' })}
            className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-md bg-white px-7 py-3 text-sm font-semibold text-plum-deep hover:bg-lilac-soft"
          >
            <span>Explore All 12 Formulations</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Regimen & Product Recommendation');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess(false);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          inquiryNature: subject,
          subject,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      setSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 lg:grid-cols-12 md:px-8">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
            Client Advisory & Concierge
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium text-plum-deep">
            Get in Touch with Vanya Earth
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary md:text-base">
            Our dedicated London botanical concierge typically responds within 24 business hours
            to assist with personalized regimen recommendations, order inquiries, and wholesale
            partnerships.
          </p>

          <div className="mt-8 space-y-5 border-t border-lilac-border pt-7 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-violet-royal" />
              <div>
                <p className="font-semibold text-plum-deep">Registered Office & Studio</p>
                <p className="mt-0.5 text-ink-muted">{COMPANY_INFO.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-violet-royal" />
              <div>
                <p className="font-semibold text-plum-deep">Concierge Email & Phone</p>
                <p className="mt-0.5 text-ink-muted">{COMPANY_INFO.email}</p>
                <p className="text-ink-muted">{COMPANY_INFO.phone} (Main Switchboard)</p>
                <p className="text-ink-muted">{COMPANY_INFO.whatsapp} (WhatsApp Concierge)</p>
                <p className="mt-1 text-xs text-ink-muted">{COMPANY_INFO.hours}</p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-lilac-border bg-white p-7 md:p-9 lg:col-span-7"
          noValidate
        >
          <h2 className="font-display text-2xl font-medium text-plum-deep">Send an Inquiry</h2>
          {success && (
            <div className="mt-4 flex items-center gap-2 rounded-md border border-success/30 bg-emerald-50 px-4 py-3 text-sm text-success">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Your botanical inquiry has been received by our London Client Concierge.</span>
            </div>
          )}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="block text-xs font-medium text-ink-secondary">
                Full Name *
              </label>
              <input
                id="c-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-xs font-medium text-ink-secondary">
                Email Address *
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-phone" className="block text-xs font-medium text-ink-secondary">
                Phone / Mobile (Optional)
              </label>
              <input
                id="c-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+44 7700 900123"
                className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-subject" className="block text-xs font-medium text-ink-secondary">
                Inquiry Nature
              </label>
              <select
                id="c-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
              >
                <option>Regimen & Product Recommendation</option>
                <option>Order Tracking & Delivery</option>
                <option>Returns & 30-Day Guarantee</option>
                <option>Wholesale & Stockist Partnership</option>
                <option>General Inquiries</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-message" className="block text-xs font-medium text-ink-secondary">
                Your Message *
              </label>
              <textarea
                id="c-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
              />
            </div>
          </div>
          {error && <p className="mt-3 text-xs text-danger">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 cursor-pointer rounded-md bg-violet-royal px-7 py-3 text-sm font-semibold text-white hover:bg-violet-hover disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Send Botanical Inquiry'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function FaqPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const [openId, setOpenId] = useState(FAQS[0].id);
  const [filter, setFilter] = useState<string>('All');

  const cats = ['All', 'Formulation', 'Ingredients', 'Shipping', 'Returns'];
  const list = filter === 'All' ? FAQS : FAQS.filter((f) => f.category === filter);

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-4xl px-5 md:px-8">
        <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
          Knowledge Base
        </p>
        <h1 className="mt-3 font-display text-4xl font-medium text-plum-deep">
          Frequently asked questions
        </h1>
        <div className="mt-8 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                filter === c
                  ? 'bg-violet-royal text-white'
                  : 'border border-lilac-border bg-white text-ink-secondary hover:text-plum-deep'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-8 divide-y divide-lilac-border border-y border-lilac-border">
          {list.map((faq) => {
            const open = openId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? '' : faq.id)}
                  aria-expanded={open}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                >
                  <div>
                    <span className="text-[11px] font-medium text-violet-royal">{faq.category}</span>
                    <h2 className="mt-0.5 font-display text-xl font-medium text-plum-deep">
                      {faq.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-violet-royal transition-transform ${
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

        <div className="mt-10 rounded-xl border border-lilac-border bg-white p-7 text-center">
          <p className="font-display text-xl text-plum-deep">Still have a question?</p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'contact' })}
            className="mt-4 cursor-pointer rounded-md bg-violet-royal px-6 py-2.5 text-sm font-semibold text-white hover:bg-violet-hover"
          >
            Contact Client Concierge
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReviewsPage({
  reviews,
  products,
  onNavigate,
}: {
  reviews: Review[];
  products: Product[];
  onNavigate: (route: AppRoute) => void;
}) {
  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              Verified Client Voices
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium text-plum-deep">
              Customer reviews
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm tabular-nums">
            <Star className="h-5 w-5 fill-gold-bright text-gold-bright" />
            <strong className="text-lg text-plum-deep">{COMPANY_INFO.ratingDisplay} / 5.0</strong>
            <span className="text-ink-subtle">· {COMPANY_INFO.verifiedCountLabel} experiences</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((rev) => {
            const product = products.find((p) => p.id === rev.productId);
            return (
              <article
                key={rev.id}
                className="flex flex-col rounded-xl border border-lilac-border bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-gold-bright">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-ink-subtle tabular-nums">{rev.createdAt}</span>
                </div>
                <h2 className="mt-3 font-display text-xl font-medium text-plum-deep">
                  “{rev.title}”
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">
                  “{rev.comment}”
                </p>
                <div className="mt-5 border-t border-lilac-border pt-4">
                  <p className="text-sm font-semibold text-plum-deep">{rev.author}</p>
                  <p className="text-xs text-ink-subtle">{rev.location}</p>
                  {product && (
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'product', slug: product.slug })}
                      className="mt-2 cursor-pointer text-xs font-medium text-violet-royal hover:underline"
                    >
                      Reviewed: {product.name} →
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function WishlistPage({
  products,
  wishlist,
  onNavigate,
  onAddToBag,
  onQuickView,
  onToggleWishlist,
}: {
  products: Product[];
  wishlist: string[];
  onNavigate: (route: AppRoute) => void;
  onAddToBag: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}) {
  const saved = products.filter((p) => wishlist.includes(p.id));
  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
              Saved Formulations
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium text-plum-deep">My Wishlist</h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Save your favourite products to easily find and order them later.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'account' })}
            className="cursor-pointer rounded-full border border-lilac-border bg-white px-4 py-2 text-xs font-medium text-violet-royal hover:border-violet-royal"
          >
            Sign In to Sync Across Devices →
          </button>
        </div>

        {saved.length === 0 ? (
          <div className="mt-10 rounded-xl border border-lilac-border bg-white py-20 text-center">
            <Heart className="mx-auto h-9 w-9 text-iris-light" />
            <p className="mt-4 font-display text-2xl text-plum-deep">No saved rituals yet</p>
            <p className="mt-2 text-sm text-ink-muted">
              Select the heart icon on any formulation to save it for later.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'all' })}
              className="mt-6 cursor-pointer rounded-md bg-violet-royal px-6 py-2.5 text-sm font-semibold text-white hover:bg-violet-hover"
            >
              Explore Collection
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isWishlisted={true}
                onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToBag={onAddToBag}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const LEGAL_NAV_LINKS: { topic: LegalSlug; label: string }[] = [
  { topic: 'terms-and-conditions', label: 'Terms Policy' },
  { topic: 'privacy-policy', label: 'Privacy Policy' },
  { topic: 'delivery', label: 'Shipping & Delivery' },
  { topic: 'returns-refunds', label: 'Returns & Refunds' },
  { topic: 'cookie-policy', label: 'Cookie Policy' },
  { topic: 'cancellation', label: 'Cancellation Policy' },
  { topic: 'payment', label: 'Payment & Security' },
  { topic: 'vat-tax', label: 'HMRC VAT & Tax' },
  { topic: 'accessibility', label: 'Accessibility Policy' },
  { topic: 'complaints', label: 'Complaints Procedure' },
  { topic: 'contact-company', label: 'Company Information' },
];

export function LegalPage({
  topic,
  onNavigate,
  onOpenCookieSettings,
}: {
  topic: LegalSlug;
  onNavigate?: (route: AppRoute) => void;
  onOpenCookieSettings?: () => void;
}) {
  const doc = LEGAL_DOCUMENTS[topic];

  // Cancellation form state
  const [cancelOrderRef, setCancelOrderRef] = useState('');
  const [cancelReason, setCancelReason] = useState('Ordered by mistake');
  const [cancelStatus, setCancelStatus] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState('');

  // Complaint form state
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintOrderRef, setComplaintOrderRef] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintSuccess, setComplaintSuccess] = useState(false);
  const [complaintError, setComplaintError] = useState('');

  const handleCancellationSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCancelError('');
    setCancelStatus(null);
    if (!cancelOrderRef.trim()) {
      setCancelError('Please enter your Order Reference Number.');
      return;
    }
    try {
      const res = await fetch('/api/cancellations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: cancelOrderRef.trim(), reason: cancelReason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit cancellation request.');
      const st = data.cancellation?.status;
      setCancelStatus(
        st === 'approved'
          ? `Order ${cancelOrderRef.trim().toUpperCase()} cancelled before dispatch. 100% refund initiated.`
          : st === 'dispatched'
            ? `Order ${cancelOrderRef.trim().toUpperCase()} has already dispatched. Please use our 14-day Returns Procedure upon delivery.`
            : `Cancellation request received for ${cancelOrderRef.trim().toUpperCase()}. Our warehouse team will confirm shortly.`,
      );
      setCancelOrderRef('');
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Unable to submit request.');
    }
  };

  const handleComplaintSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setComplaintError('');
    setComplaintSuccess(false);
    if (!complaintSubject.trim() || !complaintDesc.trim()) {
      setComplaintError('Please provide both a subject and description.');
      return;
    }
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: complaintSubject.trim(),
          orderNumber: complaintOrderRef.trim() || undefined,
          description: complaintDesc.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit complaint.');
      setComplaintSuccess(true);
      setComplaintSubject('');
      setComplaintOrderRef('');
      setComplaintDesc('');
    } catch (err) {
      setComplaintError(err instanceof Error ? err.message : 'Unable to submit complaint.');
    }
  };

  return (
    <div className="bg-porcelain pt-24 pb-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 lg:grid-cols-12 md:px-8">
        <div className="lg:col-span-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-royal uppercase">
            UK Statutory Policy · Version 1.0.0
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium text-plum-deep">{doc.title}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {doc.subtitle} · Last Updated: {doc.lastUpdated}
          </p>

          <div className="mt-10 space-y-8 border-t border-lilac-border pt-8">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-xl font-medium text-plum-deep">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{section.body}</p>
              </section>
            ))}
          </div>

          {topic === 'cookie-policy' && onOpenCookieSettings && (
            <div className="mt-10 rounded-xl border border-lilac-border bg-white p-6">
              <h2 className="font-display text-xl font-medium text-plum-deep">
                Your Current Privacy Preferences
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Review, modify, or withdraw your cookie consent preferences at any time under UK
                PECR & GDPR regulations.
              </p>
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="mt-4 cursor-pointer rounded-full bg-violet-royal px-6 py-2.5 text-sm font-medium text-white hover:bg-violet-hover"
              >
                Open Cookie Preference Centre
              </button>
            </div>
          )}

          {topic === 'cancellation' && (
            <form
              onSubmit={handleCancellationSubmit}
              className="mt-10 rounded-xl border border-lilac-border bg-white p-6 md:p-8"
            >
              <h2 className="font-display text-2xl font-medium text-plum-deep">
                Submit a Pre-Dispatch Cancellation Request
              </h2>
              {cancelStatus && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  {cancelStatus}
                </p>
              )}
              {cancelError && <p className="mt-3 text-xs text-rose-700">{cancelError}</p>}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="can-ref" className="block text-xs font-medium text-ink-secondary">
                    Order Reference Number *
                  </label>
                  <input
                    id="can-ref"
                    type="text"
                    value={cancelOrderRef}
                    onChange={(e) => setCancelOrderRef(e.target.value)}
                    placeholder="e.g. VE-1041"
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="can-reason" className="block text-xs font-medium text-ink-secondary">
                    Cancellation Reason
                  </label>
                  <select
                    id="can-reason"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  >
                    <option>Ordered by mistake</option>
                    <option>Incorrect shipping address entered</option>
                    <option>Want to change items</option>
                    <option>Delivery timeframe too long</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 cursor-pointer rounded-full bg-violet-royal px-6 py-2.5 text-sm font-medium text-white hover:bg-violet-hover"
              >
                Submit Cancellation Request
              </button>
            </form>
          )}

          {topic === 'complaints' && (
            <form
              onSubmit={handleComplaintSubmit}
              className="mt-10 rounded-xl border border-lilac-border bg-white p-6 md:p-8"
            >
              <h2 className="font-display text-2xl font-medium text-plum-deep">
                Submit a Formal Customer Complaint
              </h2>
              {complaintSuccess && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  Your formal complaint has been logged and will be acknowledged within 24 hours.
                </p>
              )}
              {complaintError && <p className="mt-3 text-xs text-rose-700">{complaintError}</p>}
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cmp-sub" className="block text-xs font-medium text-ink-secondary">
                      Complaint Subject *
                    </label>
                    <input
                      id="cmp-sub"
                      type="text"
                      value={complaintSubject}
                      onChange={(e) => setComplaintSubject(e.target.value)}
                      className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cmp-ref" className="block text-xs font-medium text-ink-secondary">
                      Related Order Reference (Optional)
                    </label>
                    <input
                      id="cmp-ref"
                      type="text"
                      value={complaintOrderRef}
                      onChange={(e) => setComplaintOrderRef(e.target.value)}
                      placeholder="e.g. VE-1041"
                      className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="cmp-desc" className="block text-xs font-medium text-ink-secondary">
                    Description of Issue *
                  </label>
                  <textarea
                    id="cmp-desc"
                    rows={4}
                    value={complaintDesc}
                    onChange={(e) => setComplaintDesc(e.target.value)}
                    className="mt-1 w-full rounded-md border border-lilac-border bg-porcelain px-3.5 py-2.5 text-sm text-plum-deep focus:border-violet-royal focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 cursor-pointer rounded-full bg-violet-royal px-6 py-2.5 text-sm font-medium text-white hover:bg-violet-hover"
              >
                Submit Complaint to Care Team
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-lilac-border bg-white p-6">
            <h3 className="font-display text-lg font-medium text-plum-deep">
              Other Statutory Documents
            </h3>
            <ul className="mt-4 space-y-1.5 text-sm">
              {LEGAL_NAV_LINKS.map((item) => (
                <li key={item.topic}>
                  <button
                    type="button"
                    onClick={() => onNavigate?.({ page: 'legal', topic: item.topic })}
                    className={`w-full cursor-pointer rounded-lg px-3 py-2 text-left transition-colors ${
                      item.topic === topic
                        ? 'bg-mist font-semibold text-violet-royal'
                        : 'text-ink-secondary hover:bg-porcelain hover:text-plum-deep'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-lilac-border pt-4 text-xs text-ink-muted space-y-1">
              <p className="font-semibold text-plum-deep">{COMPANY_INFO.legalEntity.toUpperCase()}</p>
              <p>{COMPANY_INFO.address}</p>
              <p>Company Reg: {COMPANY_INFO.companyNumber}</p>
              <p>VAT Reg: {COMPANY_INFO.vatNumber}</p>
              <p>Governing Jurisdiction: England & Wales</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
