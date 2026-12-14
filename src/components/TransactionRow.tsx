import React from 'react';
import { ArrowDownLeft, ArrowUpRight, HandCoins } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Category, Language, Transaction } from '../types/finance';
import { formatINR, formatTransactionDate, getCategoryLabel } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface TransactionRowProps {
  transaction: Transaction;
  categories: Category[];
  language: Language;
  t: Translations;
  onClick?: (tx: Transaction) => void;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  categories,
  language,
  t,
  onClick,
}) => {
  const catMap = new Map(categories.map((c) => [c.id, c]));

  let title = '';
  let subtitle = '';
  let amountPrefix = '';
  let amountColor = 'var(--text-primary)';
  let badgeBg = 'var(--bg-muted)';
  let iconNode: React.ReactNode = null;

  if (transaction.type === 'expense') {
    const cat = catMap.get(transaction.categoryId);
    title = transaction.description;
    subtitle = `${getCategoryLabel(cat, language)} · ${t.paymentMethods[transaction.paymentMethod]} · ${formatTransactionDate(transaction.dateTime, language, true)}`;
    amountPrefix = '-';
    amountColor = 'var(--accent-coral-strong)';
    badgeBg = cat ? `${cat.color}26` : 'var(--bg-muted)';
    iconNode = (
      <CategoryIcon
        iconKey={cat?.icon || 'sparkles'}
        size={18}
        color={cat?.color || 'var(--text-primary)'}
      />
    );
  } else if (transaction.type === 'income') {
    title = transaction.source;
    subtitle = `${t.transactionTypes.income} · ${t.paymentMethods[transaction.paymentMethod]} · ${formatTransactionDate(transaction.dateTime, language, true)}`;
    amountPrefix = '+';
    amountColor = 'var(--accent-sage-strong)';
    badgeBg = 'var(--accent-sage-bg)';
    iconNode = <ArrowDownLeft size={18} strokeWidth={1.8} color="var(--accent-sage-strong)" />;
  } else if (transaction.type === 'udhaar') {
    const isGiven = transaction.direction === 'given';
    title = transaction.personName;
    subtitle = `${isGiven ? t.people.youGave : t.people.youBorrowed} · ${formatTransactionDate(transaction.date, language)}`;
    amountPrefix = '';
    amountColor = isGiven ? 'var(--accent-sage-strong)' : 'var(--accent-coral-strong)';
    badgeBg = 'var(--accent-dusty-blue)';
    iconNode = <HandCoins size={18} strokeWidth={1.7} color="var(--text-primary)" />;
  } else {
    const isReceivedBack = transaction.direction === 'received_back';
    title = transaction.personName;
    subtitle = `${isReceivedBack ? t.people.theyReturned : t.people.youRepaid} · ${formatTransactionDate(transaction.date, language)}`;
    amountPrefix = '';
    amountColor = 'var(--text-secondary)';
    badgeBg = 'var(--bg-muted)';
    iconNode = <ArrowUpRight size={18} strokeWidth={1.7} color="var(--text-secondary)" />;
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(transaction)}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '12px',
        borderRadius: '13px',
        backgroundColor: 'var(--bg-app)',
        border: '1px solid var(--border-subtle)',
        textAlign: 'left',
        transition: 'background-color 160ms ease',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '11px',
          minWidth: 0,
          flex: '1 1 auto',
        }}
      >
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '11px',
            backgroundColor: badgeBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            marginTop: '1px',
          }}
        >
          {iconNode}
        </div>
        <div style={{ minWidth: 0, flex: '1 1 auto' }}>
          <div
            className="text-truncate-2"
            style={{
              fontSize: '0.95rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.3,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '0.79rem',
              color: 'var(--text-muted)',
              marginTop: '3px',
              lineHeight: 1.35,
              wordBreak: 'break-word',
            }}
          >
            {subtitle}
          </div>
          {transaction.notes ? (
            <div
              className="text-truncate-2"
              style={{
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                marginTop: '3px',
                fontStyle: 'italic',
              }}
            >
              {transaction.notes}
            </div>
          ) : null}
        </div>
      </div>

      <div
        className="amount-text"
        style={{
          fontSize: '0.96rem',
          fontWeight: 600,
          color: amountColor,
          flexShrink: 0,
          textAlign: 'right',
          maxWidth: '42%',
          paddingTop: '2px',
        }}
      >
        {amountPrefix}
        {formatINR(transaction.amount)}
      </div>
    </button>
  );
};
