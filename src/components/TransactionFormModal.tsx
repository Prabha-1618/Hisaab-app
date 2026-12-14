import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  Category,
  Language,
  PaymentMethod,
  RepaymentDirection,
  Transaction,
  UdhaarDirection,
} from '../types/finance';
import { NewTransactionInput } from '../store/useHisaabStore';
import { getNowDateTimeInput, getTodayDateInput, getCategoryLabel } from '../utils/format';
import { AddFlowType } from './AddChooserModal';
import { CategoryIcon } from './CategoryIcon';
import { ConfirmDialog } from './ConfirmDialog';

interface TransactionFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  createType: AddFlowType;
  editingTransaction: Transaction | null;
  categories: Category[];
  existingPeopleNames: string[];
  language: Language;
  t: Translations;
  onClose: () => void;
  onSaveNew: (input: NewTransactionInput) => void;
  onUpdate: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['upi', 'cash', 'card', 'bank_transfer', 'other'];

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
  open,
  mode,
  createType,
  editingTransaction,
  categories,
  existingPeopleNames,
  language,
  t,
  onClose,
  onSaveNew,
  onUpdate,
  onDelete,
}) => {
  const activeType =
    mode === 'edit' && editingTransaction ? editingTransaction.type : createType;

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [source, setSource] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat_general');
  const [dateTime, setDateTime] = useState(getNowDateTimeInput());
  const [date, setDate] = useState(getTodayDateInput());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [personName, setPersonName] = useState('');
  const [udhaarDirection, setUdhaarDirection] = useState<UdhaarDirection>('given');
  const [repaymentDirection, setRepaymentDirection] = useState<RepaymentDirection>('received_back');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setConfirmDeleteOpen(false);

    if (mode === 'edit' && editingTransaction) {
      setAmount(String(editingTransaction.amount));
      setNotes(editingTransaction.notes || '');
      if (editingTransaction.type === 'expense') {
        setDescription(editingTransaction.description);
        setCategoryId(editingTransaction.categoryId);
        setDateTime(editingTransaction.dateTime);
        setPaymentMethod(editingTransaction.paymentMethod);
      } else if (editingTransaction.type === 'income') {
        setSource(editingTransaction.source);
        setDateTime(editingTransaction.dateTime);
        setPaymentMethod(editingTransaction.paymentMethod);
      } else if (editingTransaction.type === 'udhaar') {
        setPersonName(editingTransaction.personName);
        setUdhaarDirection(editingTransaction.direction);
        setDate(editingTransaction.date);
      } else {
        setPersonName(editingTransaction.personName);
        setRepaymentDirection(editingTransaction.direction);
        setDate(editingTransaction.date);
      }
    } else {
      setAmount('');
      setDescription('');
      setSource('');
      setCategoryId(categories[0]?.id || 'cat_general');
      setDateTime(getNowDateTimeInput());
      setDate(getTodayDateInput());
      setPaymentMethod('upi');
      setPersonName('');
      setUdhaarDirection('given');
      setNotes('');
    }
  }, [open, mode, editingTransaction, categories]);

  if (!open) return null;

  const getModalTitle = (): string => {
    if (mode === 'edit') {
      if (activeType === 'expense') return t.add.editExpense;
      if (activeType === 'income') return t.add.editIncome;
      if (activeType === 'udhaar') return t.add.editUdhaar;
      return t.people.repaymentModalTitle;
    }
    if (activeType === 'expense') return t.add.addExpense;
    if (activeType === 'income') return t.add.addIncome;
    return t.add.addUdhaar;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const parsedAmount = Number(amount);

    if (!amount.trim()) {
      nextErrors.amount = t.validation.amountRequired;
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = t.validation.amountPositive;
    }

    if (activeType === 'expense') {
      if (!description.trim()) nextErrors.description = t.validation.descriptionRequired;
      if (!categoryId) nextErrors.categoryId = t.validation.categoryRequired;
      if (!dateTime) nextErrors.dateTime = t.validation.dateRequired;
    } else if (activeType === 'income') {
      if (!source.trim()) nextErrors.source = t.validation.sourceRequired;
      if (!dateTime) nextErrors.dateTime = t.validation.dateRequired;
    } else {
      if (!personName.trim()) nextErrors.personName = t.validation.personRequired;
      if (!date) nextErrors.date = t.validation.dateRequired;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const roundedAmount = Math.round(parsedAmount * 100) / 100;
    const cleanNotes = notes.trim() || undefined;

    if (mode === 'edit' && editingTransaction) {
      if (editingTransaction.type === 'expense') {
        onUpdate({
          ...editingTransaction,
          amount: roundedAmount,
          description: description.trim(),
          categoryId,
          dateTime,
          paymentMethod,
          notes: cleanNotes,
        });
      } else if (editingTransaction.type === 'income') {
        onUpdate({
          ...editingTransaction,
          amount: roundedAmount,
          source: source.trim(),
          dateTime,
          paymentMethod,
          notes: cleanNotes,
        });
      } else if (editingTransaction.type === 'udhaar') {
        onUpdate({
          ...editingTransaction,
          personName: personName.trim(),
          direction: udhaarDirection,
          amount: roundedAmount,
          date,
          notes: cleanNotes,
        });
      } else {
        onUpdate({
          ...editingTransaction,
          personName: personName.trim(),
          direction: repaymentDirection,
          amount: roundedAmount,
          date,
          notes: cleanNotes,
        });
      }
      onClose();
      return;
    }

    if (activeType === 'expense') {
      onSaveNew({
        type: 'expense',
        amount: roundedAmount,
        description: description.trim(),
        categoryId,
        dateTime,
        paymentMethod,
        notes: cleanNotes,
      });
    } else if (activeType === 'income') {
      onSaveNew({
        type: 'income',
        amount: roundedAmount,
        source: source.trim(),
        dateTime,
        paymentMethod,
        notes: cleanNotes,
      });
    } else {
      onSaveNew({
        type: 'udhaar',
        personName: personName.trim(),
        direction: udhaarDirection,
        amount: roundedAmount,
        date,
        notes: cleanNotes,
      });
    }
    onClose();
  };

  return (
    <>
      <div
        className="modal-backdrop"
        style={{ zIndex: 75 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-form-title"
        onClick={onClose}
      >
        <form
          className="modal-sheet"
          onSubmit={handleSubmit}
          onClick={(e) => e.stopPropagation()}
          noValidate
        >
          <div className="modal-header">
            <h2
              id="tx-form-title"
              className="font-serif"
              style={{ margin: 0, fontSize: '1.3rem', fontWeight: 400 }}
            >
              {getModalTitle()}
            </h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>

          <div className="modal-body">
            {/* Amount */}
            <div className="field-group">
              <label className="field-label" htmlFor="tx-amount">
                {t.add.amount}
              </label>
              <input
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                className="input-control amount-text"
                style={{ fontSize: '1.35rem', fontWeight: 600 }}
                placeholder={t.add.amountPlaceholder}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
                }}
              />
              {errors.amount ? <span className="field-error">{errors.amount}</span> : null}
            </div>

            {/* Expense-specific fields */}
            {activeType === 'expense' ? (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="tx-desc">
                    {t.add.description}
                  </label>
                  <input
                    id="tx-desc"
                    type="text"
                    className="input-control"
                    placeholder={t.add.descriptionPlaceholder}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
                    }}
                  />
                  {errors.description ? (
                    <span className="field-error">{errors.description}</span>
                  ) : null}
                </div>

                <div className="field-group">
                  <span className="field-label">{t.add.category}</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {categories.map((cat) => {
                      const selected = categoryId === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          className={`chip ${selected ? 'selected' : ''}`}
                          onClick={() => setCategoryId(cat.id)}
                        >
                          <CategoryIcon
                            iconKey={cat.icon}
                            size={15}
                            color={selected ? 'currentColor' : cat.color}
                          />
                          <span>{getCategoryLabel(cat, language)}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.categoryId ? (
                    <span className="field-error">{errors.categoryId}</span>
                  ) : null}
                </div>
              </>
            ) : null}

            {/* Income-specific fields */}
            {activeType === 'income' ? (
              <div className="field-group">
                <label className="field-label" htmlFor="tx-source">
                  {t.add.source}
                </label>
                <input
                  id="tx-source"
                  type="text"
                  className="input-control"
                  placeholder={t.add.sourcePlaceholder}
                  value={source}
                  onChange={(e) => {
                    setSource(e.target.value);
                    if (errors.source) setErrors((prev) => ({ ...prev, source: '' }));
                  }}
                />
                {errors.source ? <span className="field-error">{errors.source}</span> : null}
              </div>
            ) : null}

            {/* Udhaar / Repayment fields */}
            {activeType === 'udhaar' || activeType === 'repayment' ? (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="tx-person">
                    {t.add.personName}
                  </label>
                  <input
                    id="tx-person"
                    type="text"
                    className="input-control"
                    placeholder={t.add.personNamePlaceholder}
                    value={personName}
                    onChange={(e) => {
                      setPersonName(e.target.value);
                      if (errors.personName) setErrors((prev) => ({ ...prev, personName: '' }));
                    }}
                  />
                  {errors.personName ? (
                    <span className="field-error">{errors.personName}</span>
                  ) : null}

                  {existingPeopleNames.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                      {existingPeopleNames.slice(0, 8).map((name) => (
                        <button
                          key={name}
                          type="button"
                          className={`chip ${personName.trim().toLowerCase() === name.toLowerCase() ? 'selected' : ''}`}
                          style={{ minHeight: '30px', padding: '4px 10px', fontSize: '0.78rem' }}
                          onClick={() => {
                            setPersonName(name);
                            if (errors.personName) {
                              setErrors((prev) => ({ ...prev, personName: '' }));
                            }
                          }}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                {activeType === 'udhaar' ? (
                  <div className="field-group">
                    <span className="field-label">{t.add.directionLabel}</span>
                    <div className="two-col-grid">
                      <button
                        type="button"
                        onClick={() => setUdhaarDirection('given')}
                        style={{
                          padding: '12px',
                          borderRadius: '13px',
                          border:
                            udhaarDirection === 'given'
                              ? '2px solid var(--accent-navy)'
                              : '1px solid var(--border-subtle)',
                          backgroundColor:
                            udhaarDirection === 'given' ? 'var(--accent-sage-bg)' : 'var(--bg-app)',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {t.add.givenOption}
                        </div>
                        <div
                          style={{
                            fontSize: '0.77rem',
                            color: 'var(--text-muted)',
                            marginTop: '3px',
                          }}
                        >
                          {t.add.givenHint}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUdhaarDirection('borrowed')}
                        style={{
                          padding: '12px',
                          borderRadius: '13px',
                          border:
                            udhaarDirection === 'borrowed'
                              ? '2px solid var(--accent-navy)'
                              : '1px solid var(--border-subtle)',
                          backgroundColor:
                            udhaarDirection === 'borrowed'
                              ? 'var(--accent-coral-bg)'
                              : 'var(--bg-app)',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {t.add.borrowedOption}
                        </div>
                        <div
                          style={{
                            fontSize: '0.77rem',
                            color: 'var(--text-muted)',
                            marginTop: '3px',
                          }}
                        >
                          {t.add.borrowedHint}
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="field-group">
                    <span className="field-label">{t.people.repaymentType}</span>
                    <div className="two-col-grid">
                      <button
                        type="button"
                        className={`chip ${repaymentDirection === 'received_back' ? 'selected' : ''}`}
                        onClick={() => setRepaymentDirection('received_back')}
                        style={{ justifyContent: 'center', padding: '10px' }}
                      >
                        {t.people.receivedBackOption}
                      </button>
                      <button
                        type="button"
                        className={`chip ${repaymentDirection === 'repaid' ? 'selected' : ''}`}
                        onClick={() => setRepaymentDirection('repaid')}
                        style={{ justifyContent: 'center', padding: '10px' }}
                      >
                        {t.people.repaidOption}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : null}

            {/* Date & Time or Date */}
            {activeType === 'expense' || activeType === 'income' ? (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="tx-datetime">
                    {t.add.dateTime}
                  </label>
                  <input
                    id="tx-datetime"
                    type="datetime-local"
                    className="input-control"
                    value={dateTime}
                    onChange={(e) => {
                      setDateTime(e.target.value);
                      if (errors.dateTime) setErrors((prev) => ({ ...prev, dateTime: '' }));
                    }}
                  />
                  {errors.dateTime ? <span className="field-error">{errors.dateTime}</span> : null}
                </div>

                <div className="field-group">
                  <span className="field-label">{t.add.paymentMethod}</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {PAYMENT_METHODS.map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        className={`chip ${paymentMethod === pm ? 'selected' : ''}`}
                        onClick={() => setPaymentMethod(pm)}
                      >
                        {t.paymentMethods[pm]}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="field-group">
                <label className="field-label" htmlFor="tx-date">
                  {t.add.date}
                </label>
                <input
                  id="tx-date"
                  type="date"
                  className="input-control"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                  }}
                />
                {errors.date ? <span className="field-error">{errors.date}</span> : null}
              </div>
            )}

            {/* Notes */}
            <div className="field-group">
              <label className="field-label" htmlFor="tx-notes">
                {t.add.notesOptional}
              </label>
              <textarea
                id="tx-notes"
                className="textarea-control"
                placeholder={t.add.notesPlaceholder}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div
            className="modal-footer"
            style={{
              justifyContent: mode === 'edit' ? 'space-between' : 'flex-end',
            }}
          >
            {mode === 'edit' && editingTransaction ? (
              <button
                type="button"
                className="btn-danger"
                onClick={() => setConfirmDeleteOpen(true)}
              >
                <Trash2 size={16} strokeWidth={1.75} />
                <span>{t.add.delete}</span>
              </button>
            ) : null}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginLeft: 'auto' }}>
              <button type="button" className="btn-secondary" onClick={onClose}>
                {t.add.cancel}
              </button>
              <button type="submit" className="btn-primary">
                {mode === 'edit' ? t.add.update : t.add.save}
              </button>
            </div>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t.add.confirmDeleteTitle}
        body={t.add.confirmDeleteBody}
        confirmLabel={t.add.confirmDeleteAction}
        cancelLabel={t.common.cancel}
        danger
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          if (editingTransaction) {
            onDelete(editingTransaction.id);
          }
          setConfirmDeleteOpen(false);
          onClose();
        }}
      />
    </>
  );
};
