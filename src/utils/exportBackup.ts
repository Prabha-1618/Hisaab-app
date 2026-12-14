import { Category, HisaabStoreData, Language, Transaction } from '../types/finance';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../store/defaults';
import { getTransactionDateField, sortTransactionsNewest } from './calculations';
import { getCategoryLabel } from './format';

function escapeCsvCell(value: string | number | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvContent(
  transactions: Transaction[],
  categories: Category[],
  language: Language
): string {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const headers = [
    'ID',
    'Type',
    'Date',
    'Amount (INR)',
    'Title / Person / Source',
    'Category / Direction',
    'Payment Method',
    'Notes',
  ];

  const rows = sortTransactionsNewest(transactions).map((tx) => {
    const date = getTransactionDateField(tx);
    if (tx.type === 'expense') {
      const cat = catMap.get(tx.categoryId);
      return [
        tx.id,
        'Expense',
        date,
        tx.amount,
        tx.description,
        getCategoryLabel(cat, language),
        tx.paymentMethod,
        tx.notes || '',
      ];
    }
    if (tx.type === 'income') {
      return [
        tx.id,
        'Income',
        date,
        tx.amount,
        tx.source,
        'Income',
        tx.paymentMethod,
        tx.notes || '',
      ];
    }
    if (tx.type === 'udhaar') {
      return [
        tx.id,
        'Udhaar',
        date,
        tx.amount,
        tx.personName,
        tx.direction === 'given' ? 'Given' : 'Borrowed',
        '',
        tx.notes || '',
      ];
    }
    return [
      tx.id,
      'Repayment',
      date,
      tx.amount,
      tx.personName,
      tx.direction === 'received_back' ? 'Received Back' : 'Repaid',
      '',
      tx.notes || '',
    ];
  });

  // Add UTF-8 BOM so Excel displays ₹ and Hindi characters cleanly
  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${lines.join('\r\n')}`;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseAndValidateBackup(rawText: string): HisaabStoreData | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<HisaabStoreData>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) return null;

    const validCategories = parsed.categories.filter(
      (c): c is Category =>
        Boolean(c && typeof c.id === 'string' && typeof c.nameEn === 'string')
    );

    const validTransactions = parsed.transactions.filter((tx): tx is Transaction => {
      if (!tx || typeof tx !== 'object') return false;
      if (typeof tx.id !== 'string' || typeof tx.amount !== 'number' || !Number.isFinite(tx.amount)) {
        return false;
      }
      return (
        tx.type === 'expense' ||
        tx.type === 'income' ||
        tx.type === 'udhaar' ||
        tx.type === 'repayment'
      );
    });

    const s = parsed.settings;
    const settings = {
      language: s?.language === 'hi' ? ('hi' as const) : ('en' as const),
      appearance: s?.appearance === 'dark' ? ('dark' as const) : ('light' as const),
      theme:
        s?.theme === 'sage-linen' || s?.theme === 'terracotta-warmth'
          ? s.theme
          : DEFAULT_SETTINGS.theme,
      monthlyBudget:
        typeof s?.monthlyBudget === 'number' && Number.isFinite(s.monthlyBudget) && s.monthlyBudget >= 0
          ? s.monthlyBudget
          : DEFAULT_SETTINGS.monthlyBudget,
    };

    return {
      version: 1,
      settings,
      categories: validCategories.length > 0 ? validCategories : DEFAULT_CATEGORIES,
      transactions: validTransactions,
    };
  } catch {
    return null;
  }
}
