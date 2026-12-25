import { COMPANY_INFO } from '../shared/catalog';
import type { CartItem, CategorySlug, Product, SortOption } from '../shared/types';

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  originalSubtotal: number;
  discountSavings: number;
  shippingCost: number;
  amountToFreeShipping: number;
  freeShippingProgress: number;
  qualifiesForFreeShipping: boolean;
  vatIncluded: number;
  total: number;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatGBP(value: number): string {
  return `£${roundMoney(value).toFixed(2)}`;
}

export function computeSavingsPercent(price: number, originalPrice: number): number {
  if (originalPrice <= 0 || price >= originalPrice) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function calculateCartTotals(
  items: CartItem[],
  deliveryMethod: 'standard' | 'express' = 'standard',
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const originalSubtotal = roundMoney(
    items.reduce((sum, item) => sum + Math.max(item.originalPrice, item.price) * item.quantity, 0),
  );
  const discountSavings = roundMoney(Math.max(0, originalSubtotal - subtotal));

  const threshold = COMPANY_INFO.freeShippingThreshold;
  const qualifiesForFreeShipping = subtotal >= threshold;
  const amountToFreeShipping = roundMoney(Math.max(0, threshold - subtotal));
  const freeShippingProgress = Math.min(100, Math.round((subtotal / threshold) * 100));

  let shippingCost = 0;
  if (items.length > 0) {
    if (deliveryMethod === 'express') {
      shippingCost = COMPANY_INFO.expressShippingFee;
    } else {
      shippingCost = qualifiesForFreeShipping ? 0 : COMPANY_INFO.standardShippingFee;
    }
  }

  const total = roundMoney(subtotal + shippingCost);
  // UK 20% VAT extracted from VAT-inclusive price
  const vatIncluded = roundMoney(total - total / (1 + COMPANY_INFO.vatRate));

  return {
    itemCount,
    subtotal,
    originalSubtotal,
    discountSavings,
    shippingCost,
    amountToFreeShipping,
    freeShippingProgress,
    qualifiesForFreeShipping,
    vatIncluded,
    total,
  };
}

export interface ProductFilterOptions {
  category?: CategorySlug | 'all';
  query?: string;
  maxPrice?: number;
  sort?: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions,
): Product[] {
  const category = options.category ?? 'all';
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();
  const maxPrice = options.maxPrice ?? Number.POSITIVE_INFINITY;
  const sort = options.sort ?? 'featured';

  const filtered = products.filter((product) => {
    if (category !== 'all' && product.category !== category) {
      return false;
    }
    if (product.price > maxPrice) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        product.name,
        product.shortDescription,
        product.categoryLabel,
        product.targetConcern,
        product.label,
        product.sku,
        ...product.keyBotanicals,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating-desc':
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'featured':
      default:
        return Number(b.featured) - Number(a.featured) || a.sku.localeCompare(b.sku);
    }
  });

  return sorted;
}

export function addItemToCart(
  cart: CartItem[],
  product: Product,
  quantity = 1,
): CartItem[] {
  const safeQty = Math.max(1, Math.min(product.stock || 99, Math.floor(quantity)));
  const existing = cart.find((item) => item.productId === product.id);
  if (existing) {
    return cart.map((item) =>
      item.productId === product.id
        ? { ...item, quantity: Math.min(product.stock || 99, item.quantity + safeQty) }
        : item,
    );
  }
  return [
    ...cart,
    {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: product.size,
      categoryLabel: product.categoryLabel,
      price: product.price,
      originalPrice: product.originalPrice,
      quantity: safeQty,
      image: product.image,
      vesselType: product.vesselType,
      vesselTint: product.vesselTint,
    },
  ];
}

export function updateCartQuantity(
  cart: CartItem[],
  productId: string,
  quantity: number,
): CartItem[] {
  if (quantity <= 0) {
    return cart.filter((item) => item.productId !== productId);
  }
  return cart.map((item) =>
    item.productId === productId ? { ...item, quantity: Math.floor(quantity) } : item,
  );
}
