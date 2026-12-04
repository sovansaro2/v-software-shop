import type { Product } from '../types/product';

export function formatPrice(product: Pick<Product, 'price' | 'isFree' | 'currency'>): string {
  if (product.isFree || product.price === 0) {
    return 'Free';
  }
  if (product.price === null) {
    return 'TBA';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: product.currency,
    minimumFractionDigits: product.price % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(product.price);
}

export function formatCurrency(amount: number, currency: 'USD' = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPlatforms(platforms: string[]): string {
  return platforms.join(' · ');
}
