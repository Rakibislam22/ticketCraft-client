import type { Category } from '@/types/api';

const DHAKA_TIMEZONE = 'Asia/Dhaka';

export function formatMoney(amountMinor: number, currency = 'usd'): string {
  if (amountMinor === 0) {
    return 'Free';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}

export function toMinor(decimalInput: string): number {
  const cleaned = decimalInput.trim();
  if (!cleaned) return 0;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed * 100);
}

export function formatEventDate(isoString: string, includeZone = false): string {
  const date = new Date(isoString);

  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone: DHAKA_TIMEZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);

  return includeZone ? `${formatted} (Dhaka time)` : formatted;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  music: 'Music',
  tech: 'Tech',
  sports: 'Sports',
  food: 'Food',
  art: 'Art',
  business: 'Business',
  education: 'Education',
  other: 'Other',
};

export const CATEGORIES: Category[] = [
  'music',
  'tech',
  'sports',
  'food',
  'art',
  'business',
  'education',
  'other',
];
