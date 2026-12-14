import { Category, Language } from '../types/finance';

export function formatINR(amount: number, options?: { showDecimals?: boolean; signed?: boolean }): string {
  const showDecimals = options?.showDecimals ?? !Number.isInteger(amount);
  const absVal = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(absVal);

  if (amount < 0) {
    return `-${formatted}`;
  }
  if (options?.signed && amount > 0) {
    return `+${formatted}`;
  }
  return formatted;
}

export function getMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr) - 1;
  const d = new Date(year, month + delta, 1);
  return getMonthKey(d);
}

export function formatMonthLabel(monthKey: string, language: Language): string {
  const [yStr, mStr] = monthKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1, 1);
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function getTodayDateInput(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNowDateTimeInput(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function formatTransactionDate(
  dateOrDateTime: string,
  language: Language,
  includeTime = false
): string {
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  const normalized = dateOrDateTime.includes('T')
    ? dateOrDateTime
    : `${dateOrDateTime}T12:00`;
  const [datePart, timePart = '12:00'] = normalized.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0);

  if (Number.isNaN(dateObj.getTime())) return dateOrDateTime;

  if (includeTime && dateOrDateTime.includes('T')) {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(dateObj);
  }

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}

export function getCategoryLabel(category: Category | undefined, language: Language): string {
  if (!category) return language === 'hi' ? 'सामान्य' : 'General';
  return language === 'hi' ? category.nameHi || category.nameEn : category.nameEn || category.nameHi;
}

export function getTransactionMonthKey(dateOrDateTime: string): string {
  return dateOrDateTime.slice(0, 7);
}

export function getTransactionSortKey(dateOrDateTime: string): string {
  return dateOrDateTime.includes('T') ? dateOrDateTime : `${dateOrDateTime}T00:00`;
}
