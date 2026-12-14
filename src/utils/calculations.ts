import {
  Category,
  ExpenseTransaction,
  MonthlySummary,
  PaymentMethod,
  PersonLedgerSummary,
  RepaymentTransaction,
  Transaction,
  UdhaarTotals,
  UdhaarTransaction,
} from '../types/finance';
import { getTransactionMonthKey, getTransactionSortKey } from './format';

export function getGreetingKey(hour: number = new Date().getHours()): 'morning' | 'afternoon' | 'evening' {
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

export function getTransactionDateField(tx: Transaction): string {
  return tx.type === 'expense' || tx.type === 'income' ? tx.dateTime : tx.date;
}

export function getTransactionsForMonth(transactions: Transaction[], monthKey: string): Transaction[] {
  return transactions
    .filter((tx) => getTransactionMonthKey(getTransactionDateField(tx)) === monthKey)
    .sort((a, b) =>
      getTransactionSortKey(getTransactionDateField(b)).localeCompare(
        getTransactionSortKey(getTransactionDateField(a))
      )
    );
}

export function sortTransactionsNewest(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) =>
    getTransactionSortKey(getTransactionDateField(b)).localeCompare(
      getTransactionSortKey(getTransactionDateField(a))
    )
  );
}

export function calculateMonthlySummary(
  transactions: Transaction[],
  categories: Category[],
  monthKey: string,
  monthlyBudget: number
): MonthlySummary {
  const monthTx = getTransactionsForMonth(transactions, monthKey);

  let income = 0;
  let expenses = 0;

  const categoryMap = new Map<string, Category>();
  for (const cat of categories) {
    categoryMap.set(cat.id, cat);
  }
  const fallbackCategory: Category =
    categoryMap.get('cat_general') ||
    categories[0] || {
      id: 'cat_general',
      nameEn: 'General',
      nameHi: 'सामान्य',
      icon: 'sparkles',
      color: '#918E88',
    };

  const catTotalsMap = new Map<string, { category: Category; total: number; count: number }>();
  const paymentMap = new Map<PaymentMethod, number>();

  for (const tx of monthTx) {
    // Strictly keep Udhaar and Repayments separate from Income and Expenses
    if (tx.type === 'income') {
      income += tx.amount;
    } else if (tx.type === 'expense') {
      expenses += tx.amount;
      const cat = categoryMap.get(tx.categoryId) || fallbackCategory;
      const existing = catTotalsMap.get(cat.id);
      if (existing) {
        existing.total += tx.amount;
        existing.count += 1;
      } else {
        catTotalsMap.set(cat.id, { category: cat, total: tx.amount, count: 1 });
      }
      paymentMap.set(tx.paymentMethod, (paymentMap.get(tx.paymentMethod) || 0) + tx.amount);
    }
  }

  const balance = income - expenses;
  const budget = Math.max(0, monthlyBudget);
  const budgetUsedPercent = budget > 0 ? (expenses / budget) * 100 : 0;
  const budgetRemaining = budget - expenses;
  const isOverBudget = budget > 0 && expenses > budget;

  const categoryTotals = Array.from(catTotalsMap.values())
    .map((entry) => ({
      ...entry,
      percentage: expenses > 0 ? (entry.total / expenses) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const paymentMethodTotals = Array.from(paymentMap.entries())
    .map(([method, total]) => ({
      method,
      total,
      percentage: expenses > 0 ? (total / expenses) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    monthKey,
    income,
    expenses,
    balance,
    budget,
    budgetUsedPercent,
    budgetRemaining,
    isOverBudget,
    categoryTotals,
    paymentMethodTotals,
  };
}

export function normalizePersonKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function buildPeopleLedger(transactions: Transaction[]): PersonLedgerSummary[] {
  const groups = new Map<
    string,
    {
      name: string;
      totalGiven: number;
      totalReceivedBack: number;
      totalBorrowed: number;
      totalRepaid: number;
      lastActivityDate: string;
      entries: Array<UdhaarTransaction | RepaymentTransaction>;
    }
  >();

  for (const tx of transactions) {
    if (tx.type !== 'udhaar' && tx.type !== 'repayment') continue;
    const key = normalizePersonKey(tx.personName);
    if (!key) continue;

    let group = groups.get(key);
    if (!group) {
      group = {
        name: tx.personName.trim(),
        totalGiven: 0,
        totalReceivedBack: 0,
        totalBorrowed: 0,
        totalRepaid: 0,
        lastActivityDate: tx.date,
        entries: [],
      };
      groups.set(key, group);
    }

    if (tx.date >= group.lastActivityDate) {
      group.lastActivityDate = tx.date;
      group.name = tx.personName.trim();
    }

    if (tx.type === 'udhaar') {
      if (tx.direction === 'given') {
        group.totalGiven += tx.amount;
      } else {
        group.totalBorrowed += tx.amount;
      }
    } else {
      if (tx.direction === 'received_back') {
        group.totalReceivedBack += tx.amount;
      } else {
        group.totalRepaid += tx.amount;
      }
    }

    group.entries.push(tx);
  }

  return Array.from(groups.entries())
    .map(([key, g]) => {
      const toReceive = Math.max(0, g.totalGiven - g.totalReceivedBack);
      const toPay = Math.max(0, g.totalBorrowed - g.totalRepaid);
      const netBalance = (g.totalGiven - g.totalReceivedBack) - (g.totalBorrowed - g.totalRepaid);
      const sortedEntries = [...g.entries].sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return b.createdAt.localeCompare(a.createdAt);
      });

      return {
        key,
        name: g.name,
        totalGiven: g.totalGiven,
        totalReceivedBack: g.totalReceivedBack,
        totalBorrowed: g.totalBorrowed,
        totalRepaid: g.totalRepaid,
        toReceive,
        toPay,
        netBalance,
        lastActivityDate: g.lastActivityDate,
        entries: sortedEntries,
      };
    })
    .sort((a, b) => {
      const aOpen = a.toReceive + a.toPay > 0 ? 1 : 0;
      const bOpen = b.toReceive + b.toPay > 0 ? 1 : 0;
      if (aOpen !== bOpen) return bOpen - aOpen;
      return b.lastActivityDate.localeCompare(a.lastActivityDate);
    });
}

export function calculateUdhaarTotals(transactions: Transaction[]): UdhaarTotals {
  let totalGiven = 0;
  let totalReceivedBack = 0;
  let totalBorrowed = 0;
  let totalRepaid = 0;

  for (const tx of transactions) {
    if (tx.type === 'udhaar') {
      if (tx.direction === 'given') totalGiven += tx.amount;
      else totalBorrowed += tx.amount;
    } else if (tx.type === 'repayment') {
      if (tx.direction === 'received_back') totalReceivedBack += tx.amount;
      else totalRepaid += tx.amount;
    }
  }

  return {
    totalGiven,
    totalReceivedBack,
    totalBorrowed,
    totalRepaid,
    toReceive: Math.max(0, totalGiven - totalReceivedBack),
    toPay: Math.max(0, totalBorrowed - totalRepaid),
  };
}

export function getExpenseCountForCategory(transactions: Transaction[], categoryId: string): number {
  return transactions.filter(
    (tx): tx is ExpenseTransaction => tx.type === 'expense' && tx.categoryId === categoryId
  ).length;
}
