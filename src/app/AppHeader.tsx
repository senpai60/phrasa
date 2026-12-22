import React from 'react';
import { ThemeMode } from '../features/daily-five';
import { FlameIcon, MoonIcon, SlidersIcon, SunIcon } from '../shared';

export type AppTab = 'today' | 'archive';

interface AppHeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  archiveCount: number;
  streak: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeTab,
  onTabChange,
  archiveCount,
  streak,
  theme,
  onToggleTheme,
  onOpenSettings,
}) => {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark">Pharasa</span>
        <span className="brand-dot" aria-hidden="true" />
        <span className="brand-tag">five daily</span>
      </div>

      <nav className="nav-tabs" aria-label="Primary navigation">
        <button
          type="button"
          className={`nav-tab${activeTab === 'today' ? ' is-active' : ''}`}
          aria-current={activeTab === 'today' ? 'page' : undefined}
          onClick={() => onTabChange('today')}
        >
          Today
        </button>
        <button
          type="button"
          className={`nav-tab${activeTab === 'archive' ? ' is-active' : ''}`}
          aria-current={activeTab === 'archive' ? 'page' : undefined}
          onClick={() => onTabChange('archive')}
        >
          Archive
          {archiveCount > 0 && <span className="nav-tab-badge">{archiveCount}</span>}
        </button>
      </nav>

      <div className="header-actions">
        <div
          className={`streak-pill${streak > 0 ? ' is-live' : ''}`}
          title="Consecutive days with 5 committed words"
        >
          <FlameIcon size={12} />
          <span>{streak}d</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'paper' ? 'Ink dark' : 'Paper light'} theme`}
          title={theme === 'paper' ? 'Switch to Ink mode' : 'Switch to Paper mode'}
        >
          {theme === 'paper' ? <MoonIcon size={15} /> : <SunIcon size={15} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label="Open preferences"
          title="Preferences"
        >
          <SlidersIcon size={15} />
        </button>
      </div>
    </header>
  );
};
