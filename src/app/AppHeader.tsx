import React, { useEffect, useState } from 'react';
import { ThemeMode } from '../features/daily-five';
import {
  FlameIcon,
  MoonIcon,
  SlidersIcon,
  SunIcon,
  WinCloseIcon,
  WinMaximizeIcon,
  WinMinimizeIcon,
  WinRestoreIcon,
} from '../shared';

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
  const controls = typeof window !== 'undefined' ? window.windowControls : undefined;
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (!controls) return;
    let active = true;
    controls
      .isMaximized()
      .then((value) => {
        if (active) setIsMaximized(value);
      })
      .catch(() => {
        // Ignore IPC errors in non-electron previews
      });
    const unsubscribe = controls.onMaximizedChange((maximized) => {
      setIsMaximized(maximized);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [controls]);

  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark">Pharasa</span>
        <span className="brand-dot" aria-hidden="true" />
        <span className="brand-tag">five daily</span>
      </div>

      <nav className="nav-tabs no-drag" aria-label="Primary navigation">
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

      <div className="header-right no-drag">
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

        {controls && (
          <>
            <span className="header-divider" aria-hidden="true" />
            <div className="win-controls" aria-label="Window controls">
              <button
                type="button"
                className="win-btn"
                onClick={() => controls.minimize()}
                aria-label="Minimize window"
                title="Minimize"
              >
                <WinMinimizeIcon size={13} />
              </button>
              <button
                type="button"
                className="win-btn"
                onClick={() => controls.toggleMaximize()}
                aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
                title={isMaximized ? 'Restore' : 'Maximize'}
              >
                {isMaximized ? <WinRestoreIcon size={12} /> : <WinMaximizeIcon size={11} />}
              </button>
              <button
                type="button"
                className="win-btn is-close"
                onClick={() => controls.close()}
                aria-label="Close window"
                title="Close"
              >
                <WinCloseIcon size={13} />
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
};
