export type Language = 'en' | 'hi';

export type AppearanceMode = 'light' | 'dark';

export type ThemeId = 'soft-editorial' | 'sage-linen' | 'terracotta-warmth';

export type MainTab = 'home' | 'people';

export type PaymentMethod = 'upi' | 'cash' | 'card' | 'bank_transfer' | 'other';

export type UdhaarDirection = 'given' | 'borrowed';

export type RepaymentDirection = 'received_back' | 'repaid';

export interface Category {
  id: string;
  nameEn: string;
  nameHi: string;
  icon: string;
  color: string;
  isDefault?: boolean;
}

export interface ExpenseTransaction {
  id: string;
  type: 'expense';
  amount: number;
  description: string;
  categoryId: string;
  dateTime: string; // YYYY-MM-DDTHH:mm (local)
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncomeTransaction {
  id: string;
  type: 'income';
  amount: number;
  source: string;
  dateTime: string; // YYYY-MM-DDTHH:mm (local)
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UdhaarTransaction {
  id: string;
  type: 'udhaar';
  personName: string;
  direction: UdhaarDirection;
  amount: number;
  date: string; // YYYY-MM-DD (local)
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RepaymentTransaction {
  id: string;
  type: 'repayment';
  personName: string;
  direction: RepaymentDirection;
  amount: number;
  date: string; // YYYY-MM-DD (local)
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type Transaction =
  | ExpenseTransaction
  | IncomeTransaction
  | UdhaarTransaction
  | RepaymentTransaction;

export interface AppSettings {
  language: Language;
  appearance: AppearanceMode;
  theme: ThemeId;
  monthlyBudget: number;
}

export interface HisaabStoreData {
  version: number;
  settings: AppSettings;
  categories: Category[];
  transactions: Transaction[];
}

export interface PersonLedgerSummary {
  key: string;
  name: string;
  totalGiven: number;
  totalReceivedBack: number;
  totalBorrowed: number;
  totalRepaid: number;
  toReceive: number;
  toPay: number;
  netBalance: number; // positive = they owe you, negative = you owe them
  lastActivityDate: string;
  entries: Array<UdhaarTransaction | RepaymentTransaction>;
}

export interface MonthlySummary {
  monthKey: string; // YYYY-MM
  income: number;
  expenses: number;
  balance: number; // Income - Expenses
  budget: number;
  budgetUsedPercent: number;
  budgetRemaining: number;
  isOverBudget: boolean;
  categoryTotals: Array<{
    category: Category;
    total: number;
    percentage: number;
    count: number;
  }>;
  paymentMethodTotals: Array<{
    method: PaymentMethod;
    total: number;
    percentage: number;
  }>;
}

export interface UdhaarTotals {
  totalGiven: number;
  totalReceivedBack: number;
  totalBorrowed: number;
  totalRepaid: number;
  toReceive: number;
  toPay: number;
}
