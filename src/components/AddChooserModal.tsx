import React from 'react';
import { ArrowDownLeft, ArrowUpRight, HandCoins, X } from 'lucide-react';
import { Translations } from '../i18n/translations';

export type AddFlowType = 'expense' | 'income' | 'udhaar';

interface AddChooserModalProps {
  open: boolean;
  onClose: () => void;
  onSelectType: (type: AddFlowType) => void;
  t: Translations;
}

export const AddChooserModal: React.FC<AddChooserModalProps> = ({
  open,
  onClose,
  onSelectType,
  t,
}) => {
  if (!open) return null;

  const options: Array<{
    type: AddFlowType;
    title: string;
    desc: string;
    icon: React.ReactNode;
    accentBg: string;
  }> = [
    {
      type: 'expense',
      title: t.transactionTypes.expense,
      desc: t.add.expenseDesc,
      icon: <ArrowUpRight size={20} strokeWidth={1.8} color="var(--accent-coral-strong)" />,
      accentBg: 'var(--accent-coral-bg)',
    },
    {
      type: 'income',
      title: t.transactionTypes.income,
      desc: t.add.incomeDesc,
      icon: <ArrowDownLeft size={20} strokeWidth={1.8} color="var(--accent-sage-strong)" />,
      accentBg: 'var(--accent-sage-bg)',
    },
    {
      type: 'udhaar',
      title: t.transactionTypes.udhaar,
      desc: t.add.udhaarDesc,
      icon: <HandCoins size={20} strokeWidth={1.8} color="var(--text-primary)" />,
      accentBg: 'var(--accent-dusty-blue)',
    },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-chooser-title"
      onClick={onClose}
    >
      <div
        className="modal-sheet"
        style={{ maxWidth: '460px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h2
              id="add-chooser-title"
              className="font-serif"
              style={{ margin: 0, fontSize: '1.3rem', fontWeight: 400 }}
            >
              {t.add.chooseTitle}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {t.add.chooseSubtitle}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="modal-body" style={{ gap: '10px' }}>
          {options.map((opt) => (
            <button
              key={opt.type}
              type="button"
              onClick={() => onSelectType(opt.type)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px',
                borderRadius: '14px',
                backgroundColor: 'var(--bg-app)',
                border: '1px solid var(--border-subtle)',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: opt.accentBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {opt.icon}
              </div>
              <div style={{ minWidth: 0, flex: '1 1 auto' }}>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {opt.title}
                </div>
                <div
                  style={{
                    fontSize: '0.83rem',
                    color: 'var(--text-muted)',
                    marginTop: '2px',
                    wordBreak: 'break-word',
                  }}
                >
                  {opt.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
