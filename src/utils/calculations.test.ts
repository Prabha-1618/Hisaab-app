import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPeopleLedger,
  calculateMonthlySummary,
  calculateUdhaarTotals,
} from './calculations';
import { DEFAULT_CATEGORIES } from '../store/defaults';
import { Transaction } from '../types/finance';
import { formatINR } from './format';
import { generateCsvContent, parseAndValidateBackup } from './exportBackup';
import { TRANSLATIONS } from '../i18n/translations';

const baseMeta = {
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

test('Financial calculation rules: Udhaar and repayments never double-count as income or expense', () => {
  const transactions: Transaction[] = [
    {
      ...baseMeta,
      id: 'exp_1',
      type: 'expense',
      amount: 200,
      description: 'Food',
      categoryId: 'cat_food',
      dateTime: '2026-12-10T13:00',
      paymentMethod: 'upi',
    },
    {
      ...baseMeta,
      id: 'inc_1',
      type: 'income',
      amount: 15000,
      source: 'Salary',
      dateTime: '2026-12-01T09:00',
      paymentMethod: 'bank_transfer',
    },
    {
      ...baseMeta,
      id: 'udh_1',
      type: 'udhaar',
      personName: 'Rahul',
      direction: 'given',
      amount: 500,
      date: '2026-12-05',
    },
    {
      ...baseMeta,
      id: 'udh_2',
      type: 'udhaar',
      personName: 'Priya',
      direction: 'borrowed',
      amount: 300,
      date: '2026-12-06',
    },
    {
      ...baseMeta,
      id: 'rep_1',
      type: 'repayment',
      personName: 'Rahul',
      direction: 'received_back',
      amount: 200,
      date: '2026-12-09',
    },
    {
      ...baseMeta,
      id: 'rep_2',
      type: 'repayment',
      personName: 'Priya',
      direction: 'repaid',
      amount: 100,
      date: '2026-12-11',
    },
  ];

  const monthly = calculateMonthlySummary(
    transactions,
    DEFAULT_CATEGORIES,
    '2026-12',
    5000
  );

  // Income = 15,000, Expenses = 200, Balance = 14,800 (Udhaar/Repayments excluded!)
  assert.equal(monthly.income, 15000);
  assert.equal(monthly.expenses, 200);
  assert.equal(monthly.balance, 14800);
  assert.equal(monthly.budgetRemaining, 4800);
  assert.equal(monthly.isOverBudget, false);

  const udhaar = calculateUdhaarTotals(transactions);
  // To Receive = 500 - 200 = 300
  assert.equal(udhaar.toReceive, 300);
  // To Pay = 300 - 100 = 200
  assert.equal(udhaar.toPay, 200);

  const ledger = buildPeopleLedger(transactions);
  assert.equal(ledger.length, 2);

  const rahul = ledger.find((p) => p.name === 'Rahul');
  assert.ok(rahul);
  assert.equal(rahul.toReceive, 300);
  assert.equal(rahul.toPay, 0);
  assert.equal(rahul.entries.length, 2);

  const priya = ledger.find((p) => p.name === 'Priya');
  assert.ok(priya);
  assert.equal(priya.toReceive, 0);
  assert.equal(priya.toPay, 200);
});

test('Case-insensitive grouping of people names, over-budget state, and month isolation', () => {
  const transactions: Transaction[] = [
    {
      ...baseMeta,
      id: 'udh_a',
      type: 'udhaar',
      personName: 'Rahul',
      direction: 'given',
      amount: 1000,
      date: '2026-12-01',
    },
    {
      ...baseMeta,
      id: 'rep_a',
      type: 'repayment',
      personName: 'rahul ',
      direction: 'received_back',
      amount: 1000,
      date: '2026-12-12',
    },
    {
      ...baseMeta,
      id: 'exp_dec',
      type: 'expense',
      amount: 6500,
      description: 'Rent',
      categoryId: 'cat_bills',
      dateTime: '2026-12-05T10:00',
      paymentMethod: 'upi',
    },
    {
      ...baseMeta,
      id: 'exp_nov',
      type: 'expense',
      amount: 9999,
      description: 'November expense',
      categoryId: 'cat_general',
      dateTime: '2026-11-28T10:00',
      paymentMethod: 'cash',
    },
  ];

  const ledger = buildPeopleLedger(transactions);
  assert.equal(ledger.length, 1);
  assert.equal(ledger[0].toReceive, 0);
  assert.equal(ledger[0].netBalance, 0);

  const decSummary = calculateMonthlySummary(transactions, DEFAULT_CATEGORIES, '2026-12', 5000);
  assert.equal(decSummary.expenses, 6500);
  assert.equal(decSummary.isOverBudget, true);
  assert.equal(decSummary.budgetRemaining, -1500);
});

test('Indian Rupee formatting, CSV export, and backup validation', () => {
  assert.equal(formatINR(150000), '₹1,50,000');
  assert.equal(formatINR(-250.5), '-₹250.50');

  const csv = generateCsvContent([], DEFAULT_CATEGORIES, 'en');
  assert.ok(csv.startsWith('\uFEFFID,Type,Date'));

  const valid = parseAndValidateBackup(
    JSON.stringify({
      version: 1,
      settings: { language: 'hi', appearance: 'dark', theme: 'soft-editorial', monthlyBudget: 12000 },
      categories: DEFAULT_CATEGORIES,
      transactions: [],
    })
  );
  assert.ok(valid);
  assert.equal(valid.settings.language, 'hi');
  assert.equal(parseAndValidateBackup('{not json'), null);
});

test('i18n completeness: English and Hindi dictionaries have matching non-empty keys', () => {
  const collectKeys = (obj: unknown, prefix = ''): Array<[string, string]> => {
    const out: Array<[string, string]> = [];
    if (obj && typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj)) {
        const path = prefix ? `${prefix}.${k}` : k;
        if (typeof v === 'string') {
          out.push([path, v]);
        } else {
          out.push(...collectKeys(v, path));
        }
      }
    }
    return out;
  };

  const enEntries = collectKeys(TRANSLATIONS.en);
  const hiMap = new Map(collectKeys(TRANSLATIONS.hi));

  assert.equal(enEntries.length, hiMap.size);
  for (const [key, enVal] of enEntries) {
    assert.ok(enVal.trim().length > 0, `Empty EN string for ${key}`);
    const hiVal = hiMap.get(key);
    assert.ok(hiVal && hiVal.trim().length > 0, `Missing or empty HI string for ${key}`);
  }
});
