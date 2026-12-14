import { AppSettings, Category, HisaabStoreData } from '../types/finance';

export const STORAGE_KEY = 'hisaab_store_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  appearance: 'light',
  theme: 'soft-editorial',
  monthlyBudget: 25000,
};

export const CATEGORY_COLORS = [
  '#9EAD9C', // Muted Sage
  '#CE8278', // Soft Coral
  '#7D97B2', // Editorial Slate Blue
  '#C9A26D', // Warm Ochre
  '#8B84A3', // Dusty Plum
  '#7FA6A1', // Soft Teal
  '#918E88', // Warm Grey
];

export const CATEGORY_ICON_KEYS = [
  'utensils',
  'shopping-bag',
  'car',
  'home',
  'heart-pulse',
  'zap',
  'sparkles',
  'book-open',
  'wallet',
] as const;

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat_food',
    nameEn: 'Food & Dining',
    nameHi: 'खान-पान',
    icon: 'utensils',
    color: '#CE8278',
    isDefault: true,
  },
  {
    id: 'cat_groceries',
    nameEn: 'Groceries',
    nameHi: 'राशन और किराना',
    icon: 'shopping-bag',
    color: '#9EAD9C',
    isDefault: true,
  },
  {
    id: 'cat_transport',
    nameEn: 'Transport',
    nameHi: 'यात्रा',
    icon: 'car',
    color: '#7D97B2',
    isDefault: true,
  },
  {
    id: 'cat_bills',
    nameEn: 'Bills & Rent',
    nameHi: 'बिल और किराया',
    icon: 'home',
    color: '#C9A26D',
    isDefault: true,
  },
  {
    id: 'cat_health',
    nameEn: 'Health',
    nameHi: 'स्वास्थ्य',
    icon: 'heart-pulse',
    color: '#7FA6A1',
    isDefault: true,
  },
  {
    id: 'cat_utilities',
    nameEn: 'Utilities & Recharge',
    nameHi: 'बिजली व रिचार्ज',
    icon: 'zap',
    color: '#8B84A3',
    isDefault: true,
  },
  {
    id: 'cat_general',
    nameEn: 'General',
    nameHi: 'सामान्य',
    icon: 'sparkles',
    color: '#918E88',
    isDefault: true,
  },
];

export function createInitialStore(): HisaabStoreData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    transactions: [],
  };
}
