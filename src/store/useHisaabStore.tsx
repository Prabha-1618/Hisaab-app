import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AppSettings,
  Category,
  HisaabStoreData,
  Transaction,
} from '../types/finance';
import {
  createInitialStore,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  STORAGE_KEY,
} from './defaults';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadStoreFromStorage(): HisaabStoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw) as Partial<HisaabStoreData>;
    return {
      version: 1,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
      },
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : DEFAULT_CATEGORIES.map((c) => ({ ...c })),
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    };
  } catch {
    return createInitialStore();
  }
}

export type NewTransactionInput =
  | Omit<Extract<Transaction, { type: 'expense' }>, 'id' | 'createdAt' | 'updatedAt'>
  | Omit<Extract<Transaction, { type: 'income' }>, 'id' | 'createdAt' | 'updatedAt'>
  | Omit<Extract<Transaction, { type: 'udhaar' }>, 'id' | 'createdAt' | 'updatedAt'>
  | Omit<Extract<Transaction, { type: 'repayment' }>, 'id' | 'createdAt' | 'updatedAt'>;

interface HisaabContextValue {
  data: HisaabStoreData;
  addTransaction: (input: NewTransactionInput) => Transaction;
  updateTransaction: (updated: Transaction) => void;
  deleteTransaction: (id: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  addCategory: (cat: Omit<Category, 'id'>) => Category;
  updateCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;
  restoreData: (nextData: HisaabStoreData) => void;
  resetAllData: () => void;
}

const HisaabContext = createContext<HisaabContextValue | null>(null);

export const HisaabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<HisaabStoreData>(() => loadStoreFromStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [data]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-appearance', data.settings.appearance);
    root.setAttribute('data-theme', data.settings.theme);
    root.lang = data.settings.language;

    const themeBgMap = {
      'soft-editorial': { light: '#F7F4ED', dark: '#141922' },
      'sage-linen': { light: '#F3F5F0', dark: '#151C18' },
      'terracotta-warmth': { light: '#F8F3EE', dark: '#1B1615' },
    } as const;
    const statusBg = themeBgMap[data.settings.theme][data.settings.appearance];
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', statusBg);
    }

    // Sync Capacitor StatusBar when running inside a native Android/iOS shell
    const capStatusBar = (
      window as unknown as {
        Capacitor?: {
          isNativePlatform?: () => boolean;
          Plugins?: {
            StatusBar?: {
              setStyle?: (opts: { style: 'DARK' | 'LIGHT' }) => Promise<void>;
              setBackgroundColor?: (opts: { color: string }) => Promise<void>;
              setOverlaysWebView?: (opts: { overlay: boolean }) => Promise<void>;
            };
          };
        };
      }
    ).Capacitor;

    if (capStatusBar?.isNativePlatform?.() && capStatusBar.Plugins?.StatusBar) {
      const sb = capStatusBar.Plugins.StatusBar;
      sb.setOverlaysWebView?.({ overlay: false }).catch(() => {});
      sb.setBackgroundColor?.({ color: statusBg }).catch(() => {});
      sb.setStyle?.({
        style: data.settings.appearance === 'dark' ? 'DARK' : 'LIGHT',
      }).catch(() => {});
    }
  }, [data.settings.appearance, data.settings.theme, data.settings.language]);

  const addTransaction = useCallback((input: NewTransactionInput): Transaction => {
    const now = new Date().toISOString();
    const prefix =
      input.type === 'expense'
        ? 'exp'
        : input.type === 'income'
          ? 'inc'
          : input.type === 'udhaar'
            ? 'udh'
            : 'rep';
    const created = {
      ...input,
      id: createId(prefix),
      createdAt: now,
      updatedAt: now,
    } as Transaction;

    setData((prev) => ({
      ...prev,
      transactions: [created, ...prev.transactions],
    }));
    return created;
  }, []);

  const updateTransaction = useCallback((updated: Transaction) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === updated.id ? { ...updated, updatedAt: now } : tx
      ),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const addCategory = useCallback((cat: Omit<Category, 'id'>): Category => {
    const created: Category = {
      ...cat,
      id: createId('cat'),
      isDefault: false,
    };
    setData((prev) => ({
      ...prev,
      categories: [...prev.categories, created],
    }));
    return created;
  }, []);

  const updateCategory = useCallback((cat: Category) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === cat.id ? cat : c)),
    }));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setData((prev) => {
      if (prev.categories.length <= 1) return prev;
      const remaining = prev.categories.filter((c) => c.id !== id);
      const fallbackId =
        remaining.find((c) => c.id === 'cat_general')?.id || remaining[0].id;

      return {
        ...prev,
        categories: remaining,
        transactions: prev.transactions.map((tx) =>
          tx.type === 'expense' && tx.categoryId === id
            ? { ...tx, categoryId: fallbackId }
            : tx
        ),
      };
    });
  }, []);

  const restoreData = useCallback((nextData: HisaabStoreData) => {
    setData(nextData);
  }, []);

  const resetAllData = useCallback(() => {
    setData((prev) => ({
      ...createInitialStore(),
      settings: {
        ...DEFAULT_SETTINGS,
        language: prev.settings.language,
        appearance: prev.settings.appearance,
        theme: prev.settings.theme,
      },
    }));
  }, []);

  return (
    <HisaabContext.Provider
      value={{
        data,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        updateSettings,
        addCategory,
        updateCategory,
        deleteCategory,
        restoreData,
        resetAllData,
      }}
    >
      {children}
    </HisaabContext.Provider>
  );
};

export function useHisaabStore(): HisaabContextValue {
  const ctx = useContext(HisaabContext);
  if (!ctx) {
    throw new Error('useHisaabStore must be used inside HisaabProvider');
  }
  return ctx;
}
