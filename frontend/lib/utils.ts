import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getMonthName(date: string) {
  return new Date(date).toLocaleDateString('en-IN', { month: 'short' });
}

export function getSavings(original: number, discounted: number) {
  return original - discounted;
}

export function getDiscountPercent(original: number, discounted: number) {
  return Math.round(((original - discounted) / original) * 100);
}
