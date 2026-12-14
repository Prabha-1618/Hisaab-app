import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  HandCoins,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  Category,
  Language,
  PersonLedgerSummary,
  RepaymentDirection,
  Transaction,
  UdhaarTotals,
} from '../types/finance';
import { NewTransactionInput } from '../store/useHisaabStore';
import { formatINR, formatTransactionDate, getTodayDateInput } from '../utils/format';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TransactionRow } from '../components/TransactionRow';

interface PeopleScreenProps {
  people: PersonLedgerSummary[];
  totals: UdhaarTotals;
  categories: Category[];
  language: Language;
  t: Translations;
  onAddRepayment: (input: NewTransactionInput) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

type PeopleFilter = 'all' | 'receive' | 'pay' | 'settled';

export const PeopleScreen: React.FC<PeopleScreenProps> = ({
  people,
  totals,
  categories,
  language,
  t,
  onAddRepayment,
  onSelectTransaction,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<PeopleFilter>('all');
  const [selectedPersonKey, setSelectedPersonKey] = useState<string | null>(null);

  // Repayment modal state
  const [repaymentOpen, setRepaymentOpen] = useState(false);
  const [repaymentDir, setRepaymentDir] = useState<RepaymentDirection>('received_back');
  const [repaymentAmount, setRepaymentAmount] = useState('');
  const [repaymentDate, setRepaymentDate] = useState(getTodayDateInput());
  const [repaymentNotes, setRepaymentNotes] = useState('');
  const [repaymentError, setRepaymentError] = useState('');

  // Settle confirmation state
  const [settleConfirmOpen, setSettleConfirmOpen] = useState(false);

  const selectedPerson = useMemo(
    () => people.find((p) => p.key === selectedPersonKey) || null,
    [people, selectedPersonKey]
  );

  const filteredPeople = useMemo(() => {
    const q = search.trim().toLowerCase();
    return people.filter((p) => {
      if (filter === 'receive' && p.toReceive <= 0) return false;
      if (filter === 'pay' && p.toPay <= 0) return false;
      if (filter === 'settled' && (p.toReceive > 0 || p.toPay > 0)) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [people, filter, search]);

  const openRepaymentForPerson = (person: PersonLedgerSummary) => {
    const defaultDir: RepaymentDirection =
      person.toReceive > 0 ? 'received_back' : 'repaid';
    const defaultAmt =
      defaultDir === 'received_back' ? person.toReceive : person.toPay;

    setRepaymentDir(defaultDir);
    setRepaymentAmount(defaultAmt > 0 ? String(defaultAmt) : '');
    setRepaymentDate(getTodayDateInput());
    setRepaymentNotes('');
    setRepaymentError('');
    setRepaymentOpen(true);
  };

  const handleSaveRepayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPerson) return;

    const amt = Number(repaymentAmount);
    if (!repaymentAmount.trim()) {
      setRepaymentError(t.validation.amountRequired);
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setRepaymentError(t.validation.amountPositive);
      return;
    }
    if (!repaymentDate) {
      setRepaymentError(t.validation.dateRequired);
      return;
    }

    onAddRepayment({
      type: 'repayment',
      personName: selectedPerson.name,
      direction: repaymentDir,
      amount: Math.round(amt * 100) / 100,
      date: repaymentDate,
      notes: repaymentNotes.trim() || undefined,
    });
    setRepaymentOpen(false);
  };

  const handleSettleBalance = () => {
    if (!selectedPerson) return;
    const today = getTodayDateInput();
    if (selectedPerson.toReceive > 0) {
      onAddRepayment({
        type: 'repayment',
        personName: selectedPerson.name,
        direction: 'received_back',
        amount: Math.round(selectedPerson.toReceive * 100) / 100,
        date: today,
        notes: t.people.settled,
      });
    }
    if (selectedPerson.toPay > 0) {
      onAddRepayment({
        type: 'repayment',
        personName: selectedPerson.name,
        direction: 'repaid',
        amount: Math.round(selectedPerson.toPay * 100) / 100,
        date: today,
        notes: t.people.settled,
      });
    }
    setSettleConfirmOpen(false);
  };

  const getPersonStatusBadge = (p: PersonLedgerSummary) => {
    if (p.toReceive > 0 && p.toPay === 0) {
      return {
        label: `${t.people.willGiveYou} · ${formatINR(p.toReceive)}`,
        color: 'var(--accent-sage-strong)',
        bg: 'var(--accent-sage-bg)',
      };
    }
    if (p.toPay > 0 && p.toReceive === 0) {
      return {
        label: `${t.people.youOwe} · ${formatINR(p.toPay)}`,
        color: 'var(--accent-coral-strong)',
        bg: 'var(--accent-coral-bg)',
      };
    }
    if (p.toReceive > 0 && p.toPay > 0) {
      return {
        label:
          p.netBalance >= 0
            ? `${t.people.willGiveYou} · ${formatINR(p.netBalance)}`
            : `${t.people.youOwe} · ${formatINR(Math.abs(p.netBalance))}`,
        color:
          p.netBalance >= 0 ? 'var(--accent-sage-strong)' : 'var(--accent-coral-strong)',
        bg: p.netBalance >= 0 ? 'var(--accent-sage-bg)' : 'var(--accent-coral-bg)',
      };
    }
    return {
      label: t.people.settled,
      color: 'var(--text-muted)',
      bg: 'var(--bg-muted)',
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header */}
      <header style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <h1 className="font-serif" style={{ margin: 0, fontSize: '1.65rem', fontWeight: 400 }}>
          {t.people.title}
        </h1>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          {t.people.subtitle}
        </p>
      </header>

      {/* Summary Cards */}
      <section className="two-col-grid">
        <div className="card-compact">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {t.people.toReceive}
          </div>
          <div
            className="amount-text"
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--accent-sage-strong)',
              marginTop: '4px',
            }}
          >
            {formatINR(totals.toReceive)}
          </div>
        </div>

        <div className="card-compact">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {t.people.toPay}
          </div>
          <div
            className="amount-text"
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--accent-coral-strong)',
              marginTop: '4px',
            }}
          >
            {formatINR(totals.toPay)}
          </div>
        </div>
      </section>

      {/* Search & Filter */}
      {people.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
              placeholder={t.people.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {(
              [
                ['all', t.people.filterAll],
                ['receive', t.people.filterReceive],
                ['pay', t.people.filterPay],
                ['settled', t.people.filterSettled],
              ] as Array<[PeopleFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip ${filter === key ? 'selected' : ''}`}
                style={{ minHeight: '32px', padding: '5px 12px', fontSize: '0.81rem' }}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* People List */}
      {people.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '34px 18px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              backgroundColor: 'var(--accent-dusty-blue)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '10px',
            }}
          >
            <HandCoins size={22} strokeWidth={1.7} color="var(--text-primary)" />
          </div>
          <div style={{ fontWeight: 600, fontSize: '1rem' }}>{t.people.emptyTitle}</div>
          <p style={{ margin: '6px 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            {t.people.emptyBody}
          </p>
        </div>
      ) : filteredPeople.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--text-muted)' }}>
          {t.people.noMatch}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredPeople.map((person) => {
            const status = getPersonStatusBadge(person);
            return (
              <button
                key={person.key}
                type="button"
                className="card-compact"
                onClick={() => setSelectedPersonKey(person.key)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 auto' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--bg-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <UserRound size={18} strokeWidth={1.7} color="var(--text-primary)" />
                  </div>
                  <div style={{ minWidth: 0, flex: '1 1 auto' }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '0.98rem',
                        color: 'var(--text-primary)',
                        wordBreak: 'break-word',
                      }}
                    >
                      {person.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {formatTransactionDate(person.lastActivityDate, language)}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, maxWidth: '52%' }}>
                  <span
                    className="amount-text"
                    style={{
                      padding: '5px 10px',
                      borderRadius: '10px',
                      backgroundColor: status.bg,
                      color: status.color,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textAlign: 'right',
                      wordBreak: 'break-word',
                    }}
                  >
                    {status.label}
                  </span>
                  <ChevronRight size={17} strokeWidth={1.75} color="var(--text-muted)" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Person Detail Sheet */}
      {selectedPerson ? (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="person-detail-title"
          onClick={() => setSelectedPersonKey(null)}
        >
          <div
            className="modal-sheet"
            style={{ maxWidth: '600px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ minWidth: 0 }}>
                <h2
                  id="person-detail-title"
                  className="font-serif"
                  style={{ margin: 0, fontSize: '1.35rem', fontWeight: 400, wordBreak: 'break-word' }}
                >
                  {selectedPerson.name}
                </h2>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {selectedPerson.toReceive > 0
                    ? `${t.people.remainingToReceive}: ${formatINR(selectedPerson.toReceive)}`
                    : selectedPerson.toPay > 0
                      ? `${t.people.remainingToPay}: ${formatINR(selectedPerson.toPay)}`
                      : t.people.settled}
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedPersonKey(null)}
                aria-label={t.common.close}
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className="modal-body">
              {/* Detailed Breakdown */}
              <div className="two-col-grid">
                <div className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {t.people.givenLabel}
                  </div>
                  <div className="amount-text" style={{ fontWeight: 600, fontSize: '1rem', marginTop: '2px' }}>
                    {formatINR(selectedPerson.totalGiven)}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {t.people.receivedBackLabel}:{' '}
                    <span className="amount-text">{formatINR(selectedPerson.totalReceivedBack)}</span>
                  </div>
                </div>

                <div className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {t.people.borrowedLabel}
                  </div>
                  <div className="amount-text" style={{ fontWeight: 600, fontSize: '1rem', marginTop: '2px' }}>
                    {formatINR(selectedPerson.totalBorrowed)}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {t.people.repaidLabel}:{' '}
                    <span className="amount-text">{formatINR(selectedPerson.totalRepaid)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: '1 1 170px' }}
                  onClick={() => openRepaymentForPerson(selectedPerson)}
                >
                  {t.people.recordRepayment}
                </button>

                {selectedPerson.toReceive > 0 || selectedPerson.toPay > 0 ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: '1 1 170px' }}
                    onClick={() => setSettleConfirmOpen(true)}
                  >
                    <CheckCircle2 size={17} strokeWidth={1.75} />
                    <span>{t.people.settleBalance}</span>
                  </button>
                ) : null}
              </div>

              {/* Complete Person History */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600 }}>
                  {t.people.historyTitle}
                </h3>
                {selectedPerson.entries.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    {t.people.noHistory}
                  </p>
                ) : (
                  selectedPerson.entries.map((entry) => (
                    <TransactionRow
                      key={entry.id}
                      transaction={entry}
                      categories={categories}
                      language={language}
                      t={t}
                      onClick={onSelectTransaction}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Repayment Modal */}
      {repaymentOpen && selectedPerson ? (
        <div
          className="modal-backdrop"
          style={{ zIndex: 70 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="repayment-modal-title"
          onClick={() => setRepaymentOpen(false)}
        >
          <form
            className="modal-sheet"
            style={{ maxWidth: '460px' }}
            onSubmit={handleSaveRepayment}
            onClick={(e) => e.stopPropagation()}
            noValidate
          >
            <div className="modal-header">
              <div style={{ minWidth: 0 }}>
                <h3
                  id="repayment-modal-title"
                  className="font-serif"
                  style={{ margin: 0, fontSize: '1.25rem', fontWeight: 400 }}
                >
                  {t.people.repaymentModalTitle}
                </h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {selectedPerson.name}
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setRepaymentOpen(false)}
                aria-label={t.common.close}
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className="modal-body">
              <div className="field-group">
                <span className="field-label">{t.people.repaymentType}</span>
                <div className="two-col-grid">
                  <button
                    type="button"
                    className={`chip ${repaymentDir === 'received_back' ? 'selected' : ''}`}
                    style={{ justifyContent: 'center', padding: '10px', textAlign: 'center' }}
                    onClick={() => {
                      setRepaymentDir('received_back');
                      if (selectedPerson.toReceive > 0) {
                        setRepaymentAmount(String(selectedPerson.toReceive));
                      }
                    }}
                  >
                    {t.people.receivedBackOption}
                  </button>
                  <button
                    type="button"
                    className={`chip ${repaymentDir === 'repaid' ? 'selected' : ''}`}
                    style={{ justifyContent: 'center', padding: '10px', textAlign: 'center' }}
                    onClick={() => {
                      setRepaymentDir('repaid');
                      if (selectedPerson.toPay > 0) {
                        setRepaymentAmount(String(selectedPerson.toPay));
                      }
                    }}
                  >
                    {t.people.repaidOption}
                  </button>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="repay-amount">
                  {t.people.repaymentAmount}
                </label>
                <input
                  id="repay-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  className="input-control amount-text"
                  style={{ fontSize: '1.25rem', fontWeight: 600 }}
                  value={repaymentAmount}
                  onChange={(e) => {
                    setRepaymentAmount(e.target.value);
                    setRepaymentError('');
                  }}
                />
                {repaymentError ? (
                  <span className="field-error">{repaymentError}</span>
                ) : null}
                {Number(repaymentAmount) >
                (repaymentDir === 'received_back'
                  ? selectedPerson.toReceive
                  : selectedPerson.toPay) ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {t.validation.repaymentExceedsHint}
                  </span>
                ) : null}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="repay-date">
                  {t.people.repaymentDate}
                </label>
                <input
                  id="repay-date"
                  type="date"
                  className="input-control"
                  value={repaymentDate}
                  onChange={(e) => setRepaymentDate(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="repay-notes">
                  {t.add.notesOptional}
                </label>
                <input
                  id="repay-notes"
                  type="text"
                  className="input-control"
                  placeholder={t.add.notesPlaceholder}
                  value={repaymentNotes}
                  onChange={(e) => setRepaymentNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setRepaymentOpen(false)}
              >
                {t.add.cancel}
              </button>
              <button type="submit" className="btn-primary">
                {t.people.saveRepayment}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Settle Confirmation */}
      <ConfirmDialog
        open={settleConfirmOpen}
        title={t.people.settleConfirmTitle}
        body={
          selectedPerson
            ? `${t.people.settleConfirmBody} ${selectedPerson.name} (${formatINR(
                selectedPerson.toReceive > 0 ? selectedPerson.toReceive : selectedPerson.toPay
              )})`
            : ''
        }
        confirmLabel={t.people.settleConfirmAction}
        cancelLabel={t.common.cancel}
        onCancel={() => setSettleConfirmOpen(false)}
        onConfirm={handleSettleBalance}
      />
    </div>
  );
};
