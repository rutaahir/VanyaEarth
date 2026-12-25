import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { computeSavingsPercent, formatGBP } from '../utils/commerce';
import { SafeImage } from './SafeImage';
import type { Product } from '../shared/types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onOpenProduct: (slug: string) => void;
  onAddToBag: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  variant?: 'default' | 'featured';
}

export function ProductCard({
  product,
  isWishlisted,
  onOpenProduct,
  onAddToBag,
  onQuickView,
  onToggleWishlist,
  variant = 'default',
}: ProductCardProps) {
  const savings = computeSavingsPercent(product.price, product.originalPrice);

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-lg border border-lilac-border bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-royal/35 hover:shadow-lg ${
        variant === 'featured' ? 'shadow-sm' : ''
      }`}
    >
      {/* Image showcase frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-whisper">
        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          aria-label={`View ${product.name}`}
          className="block h-full w-full cursor-pointer focus:outline-none"
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-plum-night/55 via-transparent to-transparent" />
        </button>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className={`absolute top-3 right-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 transition-colors hover:bg-white ${
            isWishlisted ? 'text-violet-royal' : 'text-ink-muted hover:text-violet-royal'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quiet bottom caption inside image */}
        <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between text-[11px] font-medium text-white/95">
          <span>{product.label}</span>
          <span className="tabular-nums opacity-90">{product.size.split(' e ')[0]}</span>
        </div>

        {/* Hover Quick View affordance */}
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.name}`}
          className="absolute top-3 left-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3 text-xs font-medium text-plum-deep opacity-0 transition-opacity duration-200 hover:bg-white focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Quick View</span>
        </button>
      </div>

      {/* Unboxed editorial metadata */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-subtle">
          <span>{product.categoryLabel}</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Star className="h-3 w-3 fill-gold-bright text-gold-bright" />
            <span className="font-medium text-plum-deep">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </span>
        </div>

        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-plum-deep">
          <button
            type="button"
            onClick={() => onOpenProduct(product.slug)}
            className="cursor-pointer text-left hover:text-violet-royal transition-colors"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {product.shortDescription}
        </p>

        {/* Bottom baseline row */}
        <div className="mt-auto pt-5 flex items-end justify-between gap-3 border-t border-lilac-border/60">
          <div>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-lg font-semibold text-plum-deep">
                {formatGBP(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-ink-muted line-through">
                  {formatGBP(product.originalPrice)}
                </span>
              )}
            </div>
            {savings > 0 && (
              <p className="text-[11px] font-medium text-violet-royal tabular-nums">
                Save {savings}% · {product.phRange}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToBag(product)}
            disabled={product.stock === 0}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-violet-royal px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{product.stock === 0 ? 'Out of Stock' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
