import { useState, type FormEvent } from 'react';
import { Check, Droplets, RotateCcw, Star, Truck } from 'lucide-react';
import { COMPANY_INFO } from '../shared/catalog';
import { VanyaLogo } from './VanyaLogo';
import type { AppRoute } from '../shared/types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setErrorMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error('Subscription failed');
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
      setErrorMsg('Unable to subscribe right now. Please try again.');
    }
  };

  return (
    <footer className="bg-plum-night text-lilac-soft">
      {/* 4 Brand Promise Pillars */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4 md:px-8">
          <div className="flex items-start gap-3.5">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-gold-soft" />
            <div>
              <p className="text-sm font-semibold text-white">Free Delivery</p>
              <p className="mt-0.5 text-xs text-lilac-soft/75">
                Tracked UK shipping on orders over £{COMPANY_INFO.freeShippingThreshold}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Droplets className="mt-0.5 h-5 w-5 shrink-0 text-iris-light" />
            <div>
              <p className="text-sm font-semibold text-white">
                Alkaline {COMPANY_INFO.phRange}
              </p>
              <p className="mt-0.5 text-xs text-lilac-soft/75">
                Counteracts hard tap water minerals
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-iris-light" />
            <div>
              <p className="text-sm font-semibold text-white">
                {COMPANY_INFO.guaranteeDays}-Day Guarantee
              </p>
              <p className="mt-0.5 text-xs text-lilac-soft/75">
                Hassle-free returns and exchanges
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Star className="mt-0.5 h-5 w-5 shrink-0 text-gold-soft" />
            <div>
              <p className="text-sm font-semibold text-white tabular-nums">
                {COMPANY_INFO.ratingDisplay} / 5.0 Rating
              </p>
              <p className="mt-0.5 text-xs text-lilac-soft/75">
                {COMPANY_INFO.verifiedCountLabel} verified client experiences
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-12 md:px-8">
        <div className="lg:col-span-4">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="cursor-pointer"
            aria-label="Vanya Earth home"
          >
            <VanyaLogo variant="light" />
          </button>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-lilac-soft/80">
            An independent luxury botanical personal care house crafting 12 curated alkaline
            formulations to restore natural equilibrium across hair, face, and body wellness.
          </p>

          <form onSubmit={handleSubscribe} className="mt-6 max-w-sm" noValidate>
            <label htmlFor="newsletter-email" className="block text-xs font-medium text-white/90">
              Receive seasonal ritual notes
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="you@example.co.uk"
                className="min-w-0 flex-1 rounded-md border border-white/20 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-lilac-soft/50 focus:border-iris-light focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="whitespace-nowrap shrink-0 cursor-pointer rounded-md bg-violet-royal px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-iris disabled:opacity-60"
              >
                {status === 'submitting' ? 'Joining…' : 'Join'}
              </button>
            </div>
            {status === 'success' && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                <Check className="h-3.5 w-3.5" /> Thank you for subscribing.
              </p>
            )}
            {status === 'error' && (
              <p className="mt-2 text-xs text-amber-300">{errorMsg}</p>
            )}
          </form>

          <div className="mt-7 space-y-1 text-xs text-lilac-soft/65">
            <p>
              <strong className="text-lilac-soft/90">Company No:</strong> {COMPANY_INFO.companyNumber} ·{' '}
              <strong className="text-lilac-soft/90">VAT:</strong> {COMPANY_INFO.vatNumber}
            </p>
            <p>
              <strong className="text-lilac-soft/90">ICO Registration:</strong> {COMPANY_INFO.icoRegistration}
            </p>
            <p>{COMPANY_INFO.address}</p>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h4 className="font-display text-base font-medium text-white">Collections</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-lilac-soft/75">
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'shop', category: 'all' })} className="cursor-pointer hover:text-white transition-colors">
                All 12 Formulations
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'shop', category: 'hair-care' })} className="cursor-pointer hover:text-white transition-colors">
                Hair Care (5)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'shop', category: 'face-care' })} className="cursor-pointer hover:text-white transition-colors">
                Face Care (3)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'shop', category: 'body-wellness' })} className="cursor-pointer hover:text-white transition-colors">
                Body & Wellness (4)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'reviews' })} className="cursor-pointer hover:text-white transition-colors">
                Client Reviews
              </button>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="font-display text-base font-medium text-white">The House</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-lilac-soft/75">
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'our-story' })} className="cursor-pointer hover:text-white transition-colors">
                Our Botanical Story
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'about' })} className="cursor-pointer hover:text-white transition-colors">
                About Vanya Earth
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'faq' })} className="cursor-pointer hover:text-white transition-colors">
                Frequently Asked Questions
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'contact' })} className="cursor-pointer hover:text-white transition-colors">
                Client Concierge
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'wishlist' })} className="cursor-pointer hover:text-white transition-colors">
                Saved Wishlist
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'admin' })} className="cursor-pointer hover:text-white transition-colors">
                Store Management
              </button>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="font-display text-base font-medium text-white">Care & Policies</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-lilac-soft/75">
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'legal', topic: 'delivery' })} className="cursor-pointer hover:text-white transition-colors">
                Shipping & Delivery
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'legal', topic: 'returns-refunds' })} className="cursor-pointer hover:text-white transition-colors">
                Returns & Refunds
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'legal', topic: 'privacy-policy' })} className="cursor-pointer hover:text-white transition-colors">
                Privacy Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ page: 'legal', topic: 'terms-and-conditions' })} className="cursor-pointer hover:text-white transition-colors">
                Terms & Conditions
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-lilac-soft/65 sm:flex-row md:px-8">
          <p>© 2026 {COMPANY_INFO.legalEntity.toUpperCase()}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => onNavigate({ page: 'legal', topic: 'privacy-policy' })} className="cursor-pointer hover:text-white">
              Privacy
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => onNavigate({ page: 'legal', topic: 'terms-and-conditions' })} className="cursor-pointer hover:text-white">
              Terms
            </button>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">GBP (£)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
