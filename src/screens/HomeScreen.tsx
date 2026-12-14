import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  HandCoins,
  Settings,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  Category,
  Language,
  MonthlySummary,
  Transaction,
  UdhaarTotals,
} from '../types/finance';
import { getGreetingKey } from '../utils/calculations';
import {
  formatINR,
  formatMonthLabel,
  getCategoryLabel,
  getMonthKey,
} from '../utils/format';
import { CategoryIcon } from '../components/CategoryIcon';
import { TransactionRow } from '../components/TransactionRow';

interface HomeScreenProps {
  selectedMonthKey: string;
  onChangeMonth: (nextMonthKey: string) => void;
  summary: MonthlySummary;
  udhaarTotals: UdhaarTotals;
  recentTransactions: Transaction[];
  categories: Category[];
  language: Language;
  t: Translations;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onOpenReports: () => void;
  onOpenBudgetSettings: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onNavigatePeople: () => void;
  onShiftMonth: (delta: number) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  selectedMonthKey,
  onChangeMonth,
  summary,
  udhaarTotals,
  recentTransactions,
  categories,
  language,
  t,
  onOpenSettings,
  onOpenHistory,
  onOpenReports,
  onOpenBudgetSettings,
  onSelectTransaction,
  onNavigatePeople,
  onShiftMonth,
}) => {
  const greetingKey = getGreetingKey();
  const currentMonthKey = getMonthKey();
  const isCurrentMonth = selectedMonthKey === currentMonthKey;

  const progressWidth =
    summary.budget > 0 ? Math.min(100, Math.round(summary.budgetUsedPercent)) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Clean Top Header: Greeting + Top-Right Settings + Month Selector */}
      <header className="home-header">
        <div className="home-top-row">
          <h1 className="home-greeting">{t.greetings[greetingKey]}</h1>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label={t.settings.title}
          >
            <Settings size={19} strokeWidth={1.7} />
          </button>
        </div>

        <div className="month-pill">
          <button
            type="button"
            className="icon-btn"
            style={{ width: '32px', height: '32px', border: 'none', background: 'transparent' }}
            onClick={() => onShiftMonth(-1)}
            aria-label={t.home.previousMonth}
          >
            <ChevronLeft size={17} strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => !isCurrentMonth && onChangeMonth(currentMonthKey)}
            title={isCurrentMonth ? undefined : t.home.currentMonth}
            style={{
              padding: '4px 8px',
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
            }}
          >
            {formatMonthLabel(selectedMonthKey, language)}
          </button>

          <button
            type="button"
            className="icon-btn"
            style={{ width: '32px', height: '32px', border: 'none', background: 'transparent' }}
            onClick={() => onShiftMonth(1)}
            aria-label={t.home.nextMonth}
          >
            <ChevronRight size={17} strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* Hero Card: Prominent Available Balance + Monthly Income & Expenses */}
      <section className="hero-card" aria-label={t.home.availableBalance}>
        <div style={{ fontSize: '0.84rem', color: 'var(--text-on-hero-muted)' }}>
          {t.home.availableBalance}
        </div>
        <div
          className="amount-text font-serif"
          style={{
            fontSize: 'clamp(1.85rem, 7vw, 2.45rem)',
            lineHeight: 1.15,
            marginTop: '6px',
            letterSpacing: '-0.01em',
          }}
        >
          {formatINR(summary.balance)}
        </div>
        <div
          style={{
            fontSize: '0.77rem',
            color: 'var(--text-on-hero-muted)',
            marginTop: '4px',
          }}
        >
          {t.home.monthlyBalanceFormula}
        </div>

        <div
          className="two-col-grid"
          style={{
            marginTop: '18px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.8rem',
                color: 'var(--text-on-hero-muted)',
              }}
            >
              <ArrowDownLeft size={15} strokeWidth={1.9} color="#9EAD9C" />
              <span>{t.home.income}</span>
            </div>
            <div
              className="amount-text"
              style={{ fontSize: '1.12rem', fontWeight: 600, marginTop: '4px' }}
            >
              {formatINR(summary.income)}
            </div>
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.8rem',
                color: 'var(--text-on-hero-muted)',
              }}
            >
              <ArrowUpRight size={15} strokeWidth={1.9} color="#CE8278" />
              <span>{t.home.expenses}</span>
            </div>
            <div
              className="amount-text"
              style={{ fontSize: '1.12rem', fontWeight: 600, marginTop: '4px' }}
            >
              {formatINR(summary.expenses)}
            </div>
          </div>
        </div>
      </section>

      {/* Udhaar Summary: To Receive & To Pay */}
      <section className="two-col-grid" aria-label={t.nav.people}>
        <button
          type="button"
          className="card-compact"
          onClick={onNavigatePeople}
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '0.81rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              {t.home.toReceive}
            </span>
            <HandCoins size={15} strokeWidth={1.7} color="var(--accent-sage-strong)" />
          </div>
          <div
            className="amount-text"
            style={{
              fontSize: '1.14rem',
              fontWeight: 700,
              color: 'var(--accent-sage-strong)',
            }}
          >
            {formatINR(udhaarTotals.toReceive)}
          </div>
        </button>

        <button
          type="button"
          className="card-compact"
          onClick={onNavigatePeople}
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '0.81rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              {t.home.toPay}
            </span>
            <HandCoins size={15} strokeWidth={1.7} color="var(--accent-coral-strong)" />
          </div>
          <div
            className="amount-text"
            style={{
              fontSize: '1.14rem',
              fontWeight: 700,
              color: 'var(--accent-coral-strong)',
            }}
          >
            {formatINR(udhaarTotals.toPay)}
          </div>
        </button>
      </section>

      {/* Monthly Budget Progress */}
      <section className="card" aria-label={t.home.monthlyBudget}>
        <div className="flex-row-between" style={{ marginBottom: '10px' }}>
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>
            {t.home.monthlyBudget}
          </h2>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '4px 10px', minHeight: '32px', fontSize: '0.82rem' }}
            onClick={onOpenBudgetSettings}
          >
            {summary.budget > 0 ? t.home.editBudget : t.home.setBudget}
          </button>
        </div>

        {summary.budget > 0 ? (
          <>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${progressWidth}%`,
                  backgroundColor: summary.isOverBudget
                    ? 'var(--accent-coral)'
                    : 'var(--accent-sage)',
                }}
              />
            </div>

            <div
              className="flex-row-between"
              style={{ marginTop: '10px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}
            >
              <span className="amount-text">
                {formatINR(summary.expenses)} {t.home.budgetOf} {formatINR(summary.budget)}
              </span>
              <span
                className="amount-text"
                style={{
                  fontWeight: 600,
                  color: summary.isOverBudget
                    ? 'var(--accent-coral-strong)'
                    : 'var(--accent-sage-strong)',
                }}
              >
                {summary.isOverBudget
                  ? `${t.home.overBy} ${formatINR(Math.abs(summary.budgetRemaining))}`
                  : `${formatINR(summary.budgetRemaining)} ${t.home.remaining}`}
              </span>
            </div>
          </>
        ) : (
          <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-muted)' }}>
            {t.home.setBudgetPrompt}
          </p>
        )}
      </section>

      {/* Simple Spending Overview */}
      <section className="card" aria-label={t.home.spendingOverview}>
        <div className="flex-row-between" style={{ marginBottom: '12px' }}>
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>
            {t.home.spendingOverview}
          </h2>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '4px 10px', minHeight: '32px', fontSize: '0.82rem' }}
            onClick={onOpenReports}
          >
            <BarChart3 size={15} strokeWidth={1.75} />
            <span>{t.home.viewReport}</span>
          </button>
        </div>

        {summary.categoryTotals.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-muted)' }}>
            {t.home.noSpendingYet}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {summary.categoryTotals.slice(0, 4).map((item) => (
              <div key={item.category.id} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div className="flex-row-between" style={{ fontSize: '0.86rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <CategoryIcon
                      iconKey={item.category.icon}
                      size={15}
                      color={item.category.color}
                    />
                    <span style={{ fontWeight: 500, wordBreak: 'break-word' }}>
                      {getCategoryLabel(item.category, language)}
                    </span>
                  </div>
                  <span className="amount-text" style={{ fontWeight: 600 }}>
                    {formatINR(item.total)}
                  </span>
                </div>
                <div className="progress-track" style={{ height: '6px' }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, Math.round(item.percentage))}%`,
                      backgroundColor: item.category.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Transactions */}
      <section className="card" aria-label={t.home.recentTransactions}>
        <div className="flex-row-between" style={{ marginBottom: '12px' }}>
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>
            {t.home.recentTransactions}
          </h2>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '4px 10px', minHeight: '32px', fontSize: '0.82rem' }}
            onClick={onOpenHistory}
          >
            {t.home.viewAll}
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div
            style={{
              padding: '22px 12px',
              textAlign: 'center',
              borderRadius: '13px',
              backgroundColor: 'var(--bg-app)',
              border: '1px dashed var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {t.home.noTransactionsMonth}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              {t.home.addFirstTransaction}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {recentTransactions.slice(0, 5).map((tx) => (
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
      </section>
    </div>
  );
};
