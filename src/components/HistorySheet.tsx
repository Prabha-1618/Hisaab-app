import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Category, Language, Transaction } from '../types/finance';
import {
  getTransactionDateField,
  sortTransactionsNewest,
} from '../utils/calculations';
import { formatMonthLabel, getCategoryLabel, getTransactionMonthKey } from '../utils/format';
import { TransactionRow } from './TransactionRow';

interface HistorySheetProps {
  open: boolean;
  selectedMonthKey: string;
  transactions: Transaction[];
  categories: Category[];
  language: Language;
  t: Translations;
  onClose: () => void;
  onSelectTransaction: (tx: Transaction) => void;
}

type TypeFilter = 'all' | 'expense' | 'income' | 'udhaar' | 'repayment';

export const HistorySheet: React.FC<HistorySheetProps> = ({
  open,
  selectedMonthKey,
  transactions,
  categories,
  language,
  t,
  onClose,
  onSelectTransaction,
}) => {
  const [search, setSearch] = useState('');
  const [monthScope, setMonthScope] = useState<'selected' | 'all'>('selected');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sorted = sortTransactionsNewest(transactions);

    return sorted.filter((tx) => {
      if (monthScope === 'selected') {
        if (getTransactionMonthKey(getTransactionDateField(tx)) !== selectedMonthKey) {
          return false;
        }
      }
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      if (categoryFilter !== 'all') {
        if (tx.type !== 'expense' || tx.categoryId !== categoryFilter) {
          return false;
        }
      }
      if (query) {
        const haystack = [
          tx.type === 'expense' ? tx.description : '',
          tx.type === 'income' ? tx.source : '',
          tx.type === 'udhaar' || tx.type === 'repayment' ? tx.personName : '',
          tx.notes || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [transactions, monthScope, selectedMonthKey, typeFilter, categoryFilter, search]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
      onClick={onClose}
    >
      <div
        className="modal-sheet"
        style={{ maxWidth: '620px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h2
              id="history-title"
              className="font-serif"
              style={{ margin: 0, fontSize: '1.3rem', fontWeight: 400 }}
            >
              {t.history.title}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {filtered.length} {t.history.resultsCount}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="modal-body">
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search
              size={17}
              strokeWidth={1.75}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="input-control"
              style={{ paddingLeft: '38px' }}
              placeholder={t.history.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Month scope toggle */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              className={`chip ${monthScope === 'selected' ? 'selected' : ''}`}
              onClick={() => setMonthScope('selected')}
            >
              {formatMonthLabel(selectedMonthKey, language)}
            </button>
            <button
              type="button"
              className={`chip ${monthScope === 'all' ? 'selected' : ''}`}
              onClick={() => setMonthScope('all')}
            >
              {t.history.allMonths}
            </button>
          </div>

          {/* Type filter */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
            {(
              [
                ['all', t.history.allTypes],
                ['expense', t.transactionTypes.expense],
                ['income', t.transactionTypes.income],
                ['udhaar', t.transactionTypes.udhaar],
                ['repayment', t.transactionTypes.repayment],
              ] as Array<[TypeFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip ${typeFilter === key ? 'selected' : ''}`}
                style={{ minHeight: '32px', padding: '5px 11px', fontSize: '0.8rem' }}
                onClick={() => {
                  setTypeFilter(key);
                  if (key !== 'expense' && key !== 'all') {
                    setCategoryFilter('all');
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Category filter when viewing all or expenses */}
          {typeFilter === 'all' || typeFilter === 'expense' ? (
            <div className="field-group">
              <select
                aria-label={t.history.allCategories}
                className="input-control"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">{t.history.allCategories}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryLabel(cat, language)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {/* List */}
          {filtered.length === 0 ? (
            <div
              style={{
                padding: '32px 16px',
                textAlign: 'center',
                borderRadius: '14px',
                border: '1px dashed var(--border-strong)',
                color: 'var(--text-muted)',
              }}
            >
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                {t.history.emptyTitle}
              </div>
              <div style={{ fontSize: '0.86rem' }}>{t.history.emptyBody}</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {filtered.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  categories={categories}
                  language={language}
                  t={t}
                  onClick={onSelectTransaction}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
