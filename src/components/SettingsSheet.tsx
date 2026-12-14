import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  AppSettings,
  Category,
  HisaabStoreData,
  ThemeId,
  Transaction,
} from '../types/finance';
import { CATEGORY_COLORS, CATEGORY_ICON_KEYS } from '../store/defaults';
import { getCategoryLabel } from '../utils/format';
import { generateCsvContent, parseAndValidateBackup, triggerFileDownload } from '../utils/exportBackup';
import { CategoryIcon } from './CategoryIcon';
import { ConfirmDialog } from './ConfirmDialog';

interface SettingsSheetProps {
  open: boolean;
  focusSection?: 'budget' | null;
  data: HisaabStoreData;
  t: Translations;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddCategory: (cat: Omit<Category, 'id'>) => void;
  onUpdateCategory: (cat: Category) => void;
  onDeleteCategory: (id: string) => void;
  onRestoreData: (nextData: HisaabStoreData) => void;
  onResetAllData: () => void;
  onNotify: (msg: string) => void;
}

const THEME_PREVIEWS: Record<ThemeId, [string, string, string]> = {
  'soft-editorial': ['#F7F4ED', '#202E43', '#9EAD9C'],
  'sage-linen': ['#F3F5F0', '#2B3D34', '#7E9A81'],
  'terracotta-warmth': ['#F8F3EE', '#3B2D2A', '#C77667'],
};

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  open,
  focusSection,
  data,
  t,
  onClose,
  onUpdateSettings,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onRestoreData,
  onResetAllData,
  onNotify,
}) => {
  const { settings, categories, transactions } = data;
  const [budgetInput, setBudgetInput] = useState(String(settings.monthlyBudget));

  // Category editor state
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameHi, setCatNameHi] = useState('');
  const [catColor, setCatColor] = useState(CATEGORY_COLORS[0]);
  const [catIcon, setCatIcon] = useState<string>(CATEGORY_ICON_KEYS[0]);

  // Restore & Reset confirmations
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const budgetSectionRef = useRef<HTMLDivElement | null>(null);
  const [pendingRestore, setPendingRestore] = useState<HisaabStoreData | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setBudgetInput(String(settings.monthlyBudget));
  }, [settings.monthlyBudget, open]);

  useEffect(() => {
    if (open && focusSection === 'budget') {
      setTimeout(() => {
        budgetSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }
  }, [open, focusSection]);

  if (!open) return null;

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(budgetInput);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    onUpdateSettings({ monthlyBudget: Math.round(parsed) });
    onNotify(t.settings.budgetSaved);
  };

  const openNewCategoryForm = () => {
    setEditingCat(null);
    setCatNameEn('');
    setCatNameHi('');
    setCatColor(CATEGORY_COLORS[0]);
    setCatIcon(CATEGORY_ICON_KEYS[0]);
    setCatFormOpen(true);
  };

  const openEditCategoryForm = (cat: Category) => {
    setEditingCat(cat);
    setCatNameEn(cat.nameEn);
    setCatNameHi(cat.nameHi);
    setCatColor(cat.color);
    setCatIcon(cat.icon);
    setCatFormOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEn = catNameEn.trim();
    const cleanHi = catNameHi.trim() || cleanEn;
    if (!cleanEn) return;

    if (editingCat) {
      onUpdateCategory({
        ...editingCat,
        nameEn: cleanEn,
        nameHi: cleanHi,
        color: catColor,
        icon: catIcon,
      });
    } else {
      onAddCategory({
        nameEn: cleanEn,
        nameHi: cleanHi,
        color: catColor,
        icon: catIcon,
      });
    }
    setCatFormOpen(false);
    setEditingCat(null);
  };

  const handleDownloadBackup = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `hisaab-backup-${stamp}.json`,
      JSON.stringify(data, null, 2),
      'application/json'
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseAndValidateBackup(text);
      if (!parsed) {
        onNotify(t.validation.invalidBackupFile);
        return;
      }
      setPendingRestore(parsed);
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const csv = generateCsvContent(
      transactions as Transaction[],
      categories,
      settings.language
    );
    triggerFileDownload(`hisaab-export-${stamp}.csv`, csv, 'text/csv;charset=utf-8');
  };

  const handleExportJson = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `hisaab-export-${stamp}.json`,
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          currency: 'INR',
          transactions,
          categories,
        },
        null,
        2
      ),
      'application/json'
    );
  };

  return (
    <>
      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={onClose}
      >
        <div
          className="modal-sheet"
          style={{ maxWidth: '600px' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <h2
              id="settings-title"
              className="font-serif"
              style={{ margin: 0, fontSize: '1.35rem', fontWeight: 400 }}
            >
              {t.settings.title}
            </h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>

          <div className="modal-body" style={{ gap: '16px' }}>
            {/* 1. Language */}
            <section className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{t.settings.language}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {t.settings.languageDesc}
              </div>
              <div className="two-col-grid" style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  className={`chip ${settings.language === 'en' ? 'selected' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => onUpdateSettings({ language: 'en' })}
                >
                  {t.settings.english}
                </button>
                <button
                  type="button"
                  className={`chip ${settings.language === 'hi' ? 'selected' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => onUpdateSettings({ language: 'hi' })}
                >
                  {t.settings.hindi}
                </button>
              </div>
            </section>

            {/* 2. Appearance */}
            <section className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{t.settings.appearance}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {t.settings.appearanceDesc}
              </div>
              <div className="two-col-grid" style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  className={`chip ${settings.appearance === 'light' ? 'selected' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => onUpdateSettings({ appearance: 'light' })}
                >
                  <Sun size={15} strokeWidth={1.75} />
                  <span>{t.settings.light}</span>
                </button>
                <button
                  type="button"
                  className={`chip ${settings.appearance === 'dark' ? 'selected' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => onUpdateSettings({ appearance: 'dark' })}
                >
                  <Moon size={15} strokeWidth={1.75} />
                  <span>{t.settings.dark}</span>
                </button>
              </div>
            </section>

            {/* 3. Theme Customization */}
            <section className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{t.settings.theme}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {t.settings.themeDesc}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                {(['soft-editorial', 'sage-linen', 'terracotta-warmth'] as ThemeId[]).map(
                  (themeId) => {
                    const selected = settings.theme === themeId;
                    const swatches = THEME_PREVIEWS[themeId];
                    const meta = t.settings.themes[themeId];
                    return (
                      <button
                        key={themeId}
                        type="button"
                        onClick={() => onUpdateSettings({ theme: themeId })}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          padding: '10px 12px',
                          borderRadius: '12px',
                          backgroundColor: 'var(--bg-surface)',
                          border: selected
                            ? '2px solid var(--accent-navy)'
                            : '1px solid var(--border-subtle)',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                            {swatches.map((hex) => (
                              <span
                                key={hex}
                                style={{
                                  width: '14px',
                                  height: '14px',
                                  borderRadius: '999px',
                                  backgroundColor: hex,
                                  border: '1px solid rgba(0,0,0,0.14)',
                                }}
                              />
                            ))}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.89rem', fontWeight: 600 }}>{meta.name}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                              {meta.desc}
                            </div>
                          </div>
                        </div>
                        {selected ? <Check size={17} strokeWidth={2} /> : null}
                      </button>
                    );
                  }
                )}
              </div>
            </section>

            {/* 4. Monthly Budget Settings */}
            <section
              ref={budgetSectionRef}
              className="card-compact"
              style={{ backgroundColor: 'var(--bg-app)' }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>
                {t.settings.monthlyBudget}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {t.settings.monthlyBudgetDesc}
              </div>
              <form
                onSubmit={handleSaveBudget}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginTop: '10px',
                  alignItems: 'center',
                }}
              >
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="100"
                  aria-label={t.settings.budgetAmount}
                  className="input-control amount-text"
                  style={{ flex: '1 1 160px' }}
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                />
                <button type="submit" className="btn-primary">
                  {t.settings.saveBudget}
                </button>
              </form>
            </section>

            {/* 5. Manage Categories */}
            <section className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
              <div className="flex-row-between">
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>
                    {t.settings.categories}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {t.settings.categoriesDesc}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: '36px', padding: '7px 12px', fontSize: '0.83rem' }}
                  onClick={openNewCategoryForm}
                >
                  <Plus size={15} strokeWidth={2} />
                  <span>{t.settings.addCategory}</span>
                </button>
              </div>

              {catFormOpen ? (
                <form
                  onSubmit={handleSaveCategory}
                  style={{
                    marginTop: '12px',
                    padding: '12px',
                    borderRadius: '12px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div className="two-col-grid">
                    <div className="field-group">
                      <label className="field-label" htmlFor="cat-en">
                        {t.settings.categoryNameEn}
                      </label>
                      <input
                        id="cat-en"
                        type="text"
                        className="input-control"
                        value={catNameEn}
                        onChange={(e) => setCatNameEn(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="field-label" htmlFor="cat-hi">
                        {t.settings.categoryNameHi}
                      </label>
                      <input
                        id="cat-hi"
                        type="text"
                        className="input-control"
                        value={catNameHi}
                        onChange={(e) => setCatNameHi(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="field-group">
                    <span className="field-label">{t.settings.categoryColor}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {CATEGORY_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setCatColor(hex)}
                          aria-label={hex}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '999px',
                            backgroundColor: hex,
                            border:
                              catColor === hex
                                ? '3px solid var(--text-primary)'
                                : '1px solid rgba(0,0,0,0.15)',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="field-group">
                    <span className="field-label">{t.settings.categoryIcon}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {CATEGORY_ICON_KEYS.map((iconKey) => (
                        <button
                          key={iconKey}
                          type="button"
                          className={`chip ${catIcon === iconKey ? 'selected' : ''}`}
                          style={{ padding: '6px 10px' }}
                          onClick={() => setCatIcon(iconKey)}
                        >
                          <CategoryIcon iconKey={iconKey} size={16} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ minHeight: '38px', padding: '8px 14px' }}
                      onClick={() => setCatFormOpen(false)}
                    >
                      {t.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{ minHeight: '38px', padding: '8px 14px' }}
                    >
                      {t.add.save}
                    </button>
                  </div>
                </form>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginTop: '12px' }}>
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '8px 10px',
                      borderRadius: '11px',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '9px',
                          backgroundColor: `${cat.color}26`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <CategoryIcon iconKey={cat.icon} size={15} color={cat.color} />
                      </div>
                      <span
                        style={{
                          fontSize: '0.88rem',
                          fontWeight: 500,
                          wordBreak: 'break-word',
                        }}
                      >
                        {getCategoryLabel(cat, settings.language)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: '32px', height: '32px' }}
                        aria-label={t.common.edit}
                        onClick={() => openEditCategoryForm(cat)}
                      >
                        <Pencil size={14} strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: '32px', height: '32px' }}
                        aria-label={t.common.delete}
                        onClick={() => {
                          if (categories.length <= 1) {
                            onNotify(t.settings.cannotDeleteLastCategory);
                            return;
                          }
                          onDeleteCategory(cat.id);
                        }}
                      >
                        <Trash2 size={14} strokeWidth={1.75} color="var(--accent-coral-strong)" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 6. Backup and Restore */}
            <section className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>
                {t.settings.backupRestore}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {t.settings.backupRestoreDesc}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: '1 1 160px' }}
                  onClick={handleDownloadBackup}
                >
                  <Download size={16} strokeWidth={1.75} />
                  <span>{t.settings.downloadBackup}</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: '1 1 160px' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={16} strokeWidth={1.75} />
                  <span>{t.settings.restoreBackup}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </div>
            </section>

            {/* 7. Export Data */}
            <section className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{t.settings.exportData}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {t.settings.exportDataDesc}
              </div>
              <div className="two-col-grid" style={{ marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={handleExportCsv}>
                  <Download size={16} strokeWidth={1.75} />
                  <span>{t.settings.exportCsv}</span>
                </button>
                <button type="button" className="btn-secondary" onClick={handleExportJson}>
                  <Download size={16} strokeWidth={1.75} />
                  <span>{t.settings.exportJson}</span>
                </button>
              </div>
            </section>

            {/* 8. About Hisaab */}
            <section className="card-compact" style={{ backgroundColor: 'var(--bg-app)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src="/bear-logo.jpg"
                  alt="Hisaab bear mascot"
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    objectFit: 'cover',
                    border: '1px solid var(--border-subtle)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div className="font-serif" style={{ fontSize: '1.15rem' }}>
                    {t.appName}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {t.settings.versionLabel} · {t.settings.localFirstBadge}
                  </div>
                </div>
              </div>
              <p
                style={{
                  margin: '10px 0 12px',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                }}
              >
                {t.settings.aboutBody}
              </p>

              <button
                type="button"
                className="btn-danger"
                style={{ width: '100%' }}
                onClick={() => setConfirmResetOpen(true)}
              >
                <RotateCcw size={16} strokeWidth={1.75} />
                <span>{t.settings.clearAllData}</span>
              </button>
            </section>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingRestore)}
        title={t.settings.restoreConfirmTitle}
        body={t.settings.restoreConfirmBody}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
        onCancel={() => setPendingRestore(null)}
        onConfirm={() => {
          if (pendingRestore) {
            onRestoreData(pendingRestore);
            onNotify(t.settings.restoreSuccess);
          }
          setPendingRestore(null);
        }}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title={t.settings.clearConfirmTitle}
        body={t.settings.clearConfirmBody}
        confirmLabel={t.settings.clearConfirmAction}
        cancelLabel={t.common.cancel}
        danger
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          onResetAllData();
          setConfirmResetOpen(false);
          onNotify(t.settings.dataCleared);
        }}
      />
    </>
  );
};
