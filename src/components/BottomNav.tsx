import React from 'react';
import { Home, Plus, Users } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { MainTab } from '../types/finance';

interface BottomNavProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  onOpenAdd: () => void;
  t: Translations;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenAdd,
  t,
}) => {
  return (
    <div className="bottom-nav-wrap">
      <nav className="bottom-nav" aria-label="Main navigation">
        <button
          type="button"
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
        >
          <Home size={20} strokeWidth={1.75} />
          <span>{t.nav.home}</span>
        </button>

        <button
          type="button"
          className="nav-add-btn"
          onClick={onOpenAdd}
          aria-label={t.nav.add}
        >
          <Plus size={20} strokeWidth={2.2} />
          <span>{t.nav.add}</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'people' ? 'active' : ''}`}
          onClick={() => onSelectTab('people')}
          aria-current={activeTab === 'people' ? 'page' : undefined}
        >
          <Users size={20} strokeWidth={1.75} />
          <span>{t.nav.people}</span>
        </button>
      </nav>
    </div>
  );
};
