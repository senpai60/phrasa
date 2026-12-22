import React from 'react';
import {
  FlameIcon,
  MoonIcon,
  SlidersIcon,
  WinCloseIcon,
  WinMaximizeIcon,
  WinMinimizeIcon,
} from '../../shared/Icons';

export const Header: React.FC = () => {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark">Pharasa</span>
        <span className="brand-dot" />
        <span className="brand-tag">five daily</span>
      </div>

      <nav className="nav-tabs no-drag">
        <button type="button" className="nav-tab is-active">
          Today
        </button>
        <button type="button" className="nav-tab">
          Archive
          <span className="nav-tab-badge">4</span>
        </button>
      </nav>

      <div className="header-right no-drag">
        <div className="header-actions">
          <div className="streak-pill is-live">
            <FlameIcon size={12} />
            <span>4d</span>
          </div>

          <button type="button" className="icon-btn" title="Switch theme">
            <MoonIcon size={15} />
          </button>

          <button type="button" className="icon-btn" title="Preferences">
            <SlidersIcon size={15} />
          </button>
        </div>

        <span className="header-divider" />

        <div className="win-controls">
          <button type="button" className="win-btn" title="Minimize">
            <WinMinimizeIcon size={13} />
          </button>
          <button type="button" className="win-btn" title="Maximize">
            <WinMaximizeIcon size={11} />
          </button>
          <button type="button" className="win-btn is-close" title="Close">
            <WinCloseIcon size={13} />
          </button>
        </div>
      </div>
    </header>
  );
};
