import React from 'react';
import { X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Language, MonthlySummary } from '../types/finance';
import { formatINR, formatMonthLabel, getCategoryLabel } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ReportsSheetProps {
  open: boolean;
  summary: MonthlySummary;
  language: Language;
  t: Translations;
  onClose: () => void;
}

export const ReportsSheet: React.FC<ReportsSheetProps> = ({
  open,
  summary,
  language,
  t,
  onClose,
}) => {
  if (!open) return null;

  const savingsRate =
    summary.income > 0 ? Math.round(((summary.income - summary.expenses) / summary.income) * 100) : 0;

  let budgetHealthText = t.reports.onTrack;
  let budgetHealthColor = 'var(--accent-sage-strong)';
  if (summary.isOverBudget) {
    budgetHealthText = t.reports.overBudget;
    budgetHealthColor = 'var(--accent-coral-strong)';
  } else if (summary.budget > 0 && summary.budgetUsedPercent >= 80) {
    budgetHealthText = t.reports.nearingLimit;
    budgetHealthColor = 'var(--accent-coral-strong)';
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reports-title"
      onClick={onClose}
    >
      <div
        className="modal-sheet"
        style={{ maxWidth: '600px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h2
              id="reports-title"
              className="font-serif"
              style={{ margin: 0, fontSize: '1.3rem', fontWeight: 400 }}
            >
              {t.reports.title}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {formatMonthLabel(summary.monthKey, language)} · {t.reports.subtitle}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="modal-body">
          {summary.income === 0 && summary.expenses === 0 ? (
            <div
              style={{
                padding: '28px 16px',
                textAlign: 'center',
                borderRadius: '14px',
                border: '1px dashed var(--border-strong)',
                color: 'var(--text-muted)',
              }}
            >
              {t.reports.noDataForMonth}
            </div>
          ) : (
            <>
              {/* Key Metrics */}
              <div className="two-col-grid">
                <div className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {t.reports.netSavings}
                  </div>
                  <div
                    className="amount-text"
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      marginTop: '4px',
                      color:
                        summary.balance >= 0
                          ? 'var(--accent-sage-strong)'
                          : 'var(--accent-coral-strong)',
                    }}
                  >
                    {formatINR(summary.balance)}
                  </div>
                </div>

                <div className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {t.reports.savingsRate}
                  </div>
                  <div
                    className="amount-text"
                    style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '4px' }}
                  >
                    {summary.income > 0 ? `${savingsRate}%` : '—'}
                  </div>
                </div>
              </div>

              {/* Budget Health */}
              {summary.budget > 0 ? (
                <div className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
                  <div className="flex-row-between" style={{ marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                      {t.reports.budgetHealth}
                    </span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: budgetHealthColor }}>
                      {budgetHealthText}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, Math.round(summary.budgetUsedPercent))}%`,
                        backgroundColor: summary.isOverBudget
                          ? 'var(--accent-coral)'
                          : 'var(--accent-sage)',
                      }}
                    />
                  </div>
                  <div
                    className="flex-row-between"
                    style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}
                  >
                    <span className="amount-text">
                      {formatINR(summary.expenses)} / {formatINR(summary.budget)}
                    </span>
                    <span className="amount-text">{Math.round(summary.budgetUsedPercent)}%</span>
                  </div>
                </div>
              ) : null}

              {/* Category Breakdown */}
              {summary.categoryTotals.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600 }}>
                    {t.reports.topCategories}
                  </h3>
                  {summary.categoryTotals.map((item) => (
                    <div
                      key={item.category.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '12px',
                        backgroundColor: 'var(--bg-app)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex-row-between" style={{ marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <CategoryIcon
                            iconKey={item.category.icon}
                            size={16}
                            color={item.category.color}
                          />
                          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                            {getCategoryLabel(item.category, language)}
                          </span>
                          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            ({item.count} {t.reports.transactionsLabel})
                          </span>
                        </div>
                        <div className="amount-text" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                          {formatINR(item.total)} ({Math.round(item.percentage)}%)
                        </div>
                      </div>
                      <div className="progress-track" style={{ height: '7px' }}>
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
              ) : null}

              {/* Payment Method Breakdown */}
              {summary.paymentMethodTotals.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600 }}>
                    {t.reports.paymentBreakdown}
                  </h3>
                  <div className="two-col-grid">
                    {summary.paymentMethodTotals.map((pm) => (
                      <div
                        key={pm.method}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '12px',
                          backgroundColor: 'var(--bg-app)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {t.paymentMethods[pm.method]}
                        </div>
                        <div className="amount-text" style={{ fontSize: '0.96rem', fontWeight: 600, marginTop: '2px' }}>
                          {formatINR(pm.total)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          )}

          <p
            style={{
              margin: '4px 0 0',
              fontSize: '0.79rem',
              color: 'var(--text-muted)',
              padding: '10px 12px',
              borderRadius: '12px',
              backgroundColor: 'var(--bg-muted)',
            }}
          >
            {t.reports.udhaarNote}
          </p>
        </div>
      </div>
    </div>
  );
};
