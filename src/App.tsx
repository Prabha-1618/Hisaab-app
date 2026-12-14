import React, { useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from './i18n/translations';
import { HisaabProvider, NewTransactionInput, useHisaabStore } from './store/useHisaabStore';
import { MainTab, Transaction } from './types/finance';
import {
  buildPeopleLedger,
  calculateMonthlySummary,
  calculateUdhaarTotals,
  getTransactionsForMonth,
} from './utils/calculations';
import { getMonthKey, shiftMonthKey } from './utils/format';
import { HomeScreen } from './screens/HomeScreen';
import { PeopleScreen } from './screens/PeopleScreen';
import { BottomNav } from './components/BottomNav';
import { AddChooserModal, AddFlowType } from './components/AddChooserModal';
import { TransactionFormModal } from './components/TransactionFormModal';
import { HistorySheet } from './components/HistorySheet';
import { ReportsSheet } from './components/ReportsSheet';
import { SettingsSheet } from './components/SettingsSheet';

const HisaabAppContent: React.FC = () => {
  const {
    data,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateSettings,
    addCategory,
    updateCategory,
    deleteCategory,
    restoreData,
    resetAllData,
  } = useHisaabStore();

  const { settings, categories, transactions } = data;
  const t = TRANSLATIONS[settings.language];

  // Splash state (subtle 550ms brand intro)
  const [splashState, setSplashState] = useState<'visible' | 'hiding' | 'gone'>('visible');
  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashState('hiding'), 450);
    const removeTimer = setTimeout(() => setSplashState('gone'), 720);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  // Navigation & sheets
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(() => getMonthKey());

  const [chooserOpen, setChooserOpen] = useState(false);
  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    createType: AddFlowType;
    editingTransaction: Transaction | null;
  }>({
    open: false,
    mode: 'create',
    createType: 'expense',
    editingTransaction: null,
  });

  const [historyOpen, setHistoryOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsFocus, setSettingsFocus] = useState<'budget' | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  const monthTransactions = useMemo(
    () => getTransactionsForMonth(transactions, selectedMonthKey),
    [transactions, selectedMonthKey]
  );

  const monthlySummary = useMemo(
    () =>
      calculateMonthlySummary(
        transactions,
        categories,
        selectedMonthKey,
        settings.monthlyBudget
      ),
    [transactions, categories, selectedMonthKey, settings.monthlyBudget]
  );

  const peopleLedger = useMemo(() => buildPeopleLedger(transactions), [transactions]);
  const udhaarTotals = useMemo(() => calculateUdhaarTotals(transactions), [transactions]);
  const existingPeopleNames = useMemo(
    () => peopleLedger.map((p) => p.name),
    [peopleLedger]
  );

  const openCreateForm = (type: AddFlowType) => {
    setChooserOpen(false);
    setFormModalState({
      open: true,
      mode: 'create',
      createType: type,
      editingTransaction: null,
    });
  };

  const openEditForm = (tx: Transaction) => {
    setFormModalState({
      open: true,
      mode: 'edit',
      createType: 'expense',
      editingTransaction: tx,
    });
  };

  const handleSaveNew = (input: NewTransactionInput) => {
    addTransaction(input);
    if (input.type === 'expense' || input.type === 'income') {
      const txMonth = input.dateTime.slice(0, 7);
      if (txMonth && txMonth !== selectedMonthKey) {
        setSelectedMonthKey(txMonth);
      }
    }
    notify(t.common.saved);
  };

  const handleUpdate = (tx: Transaction) => {
    updateTransaction(tx);
    notify(t.common.saved);
  };

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    notify(t.common.deleted);
  };

  return (
    <div className="app-shell">
      {splashState !== 'gone' ? (
        <div
          className={`splash-overlay ${splashState === 'hiding' ? 'hiding' : ''}`}
          onClick={() => setSplashState('gone')}
          role="presentation"
        >
          <img src="/bear-logo.jpg" alt="Hisaab mascot" className="splash-logo" />
          <div className="font-serif" style={{ fontSize: '1.9rem', letterSpacing: '-0.01em' }}>
            {t.appName}
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            {t.tagline}
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      <main className="app-container">
        {activeTab === 'home' ? (
          <HomeScreen
            selectedMonthKey={selectedMonthKey}
            onChangeMonth={setSelectedMonthKey}
            onShiftMonth={(delta) =>
              setSelectedMonthKey((prev) => shiftMonthKey(prev, delta))
            }
            summary={monthlySummary}
            udhaarTotals={udhaarTotals}
            recentTransactions={monthTransactions}
            categories={categories}
            language={settings.language}
            t={t}
            onOpenSettings={() => {
              setSettingsFocus(null);
              setSettingsOpen(true);
            }}
            onOpenHistory={() => setHistoryOpen(true)}
            onOpenReports={() => setReportsOpen(true)}
            onOpenBudgetSettings={() => {
              setSettingsFocus('budget');
              setSettingsOpen(true);
            }}
            onSelectTransaction={openEditForm}
            onNavigatePeople={() => setActiveTab('people')}
          />
        ) : (
          <PeopleScreen
            people={peopleLedger}
            totals={udhaarTotals}
            categories={categories}
            language={settings.language}
            t={t}
            onAddRepayment={(input) => {
              addTransaction(input);
              notify(t.common.saved);
            }}
            onSelectTransaction={openEditForm}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAdd={() => setChooserOpen(true)}
        t={t}
      />

      <AddChooserModal
        open={chooserOpen}
        onClose={() => setChooserOpen(false)}
        onSelectType={openCreateForm}
        t={t}
      />

      <TransactionFormModal
        open={formModalState.open}
        mode={formModalState.mode}
        createType={formModalState.createType}
        editingTransaction={formModalState.editingTransaction}
        categories={categories}
        existingPeopleNames={existingPeopleNames}
        language={settings.language}
        t={t}
        onClose={() => setFormModalState((prev) => ({ ...prev, open: false }))}
        onSaveNew={handleSaveNew}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
      />

      <HistorySheet
        open={historyOpen}
        selectedMonthKey={selectedMonthKey}
        transactions={transactions}
        categories={categories}
        language={settings.language}
        t={t}
        onClose={() => setHistoryOpen(false)}
        onSelectTransaction={openEditForm}
      />

      <ReportsSheet
        open={reportsOpen}
        summary={monthlySummary}
        language={settings.language}
        t={t}
        onClose={() => setReportsOpen(false)}
      />

      <SettingsSheet
        open={settingsOpen}
        focusSection={settingsFocus}
        data={data}
        t={t}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onAddCategory={addCategory}
        onUpdateCategory={updateCategory}
        onDeleteCategory={deleteCategory}
        onRestoreData={restoreData}
        onResetAllData={resetAllData}
        onNotify={notify}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <HisaabProvider>
      <HisaabAppContent />
    </HisaabProvider>
  );
};

export default App;
