import React from 'react';
import { PoolSizeOption, ThemeMode } from '../../daily-five';
import { CloseIcon, Modal } from '../../../shared';

interface SettingsModalProps {
  open: boolean;
  theme: ThemeMode;
  poolSize: PoolSizeOption;
  onClose: () => void;
  onThemeChange: (theme: ThemeMode) => void;
  onPoolSizeChange: (size: PoolSizeOption) => void;
  onResetToday: () => void;
  onClearArchive: () => void;
}

const POOL_SIZES: PoolSizeOption[] = [8, 12, 16];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  theme,
  poolSize,
  onClose,
  onThemeChange,
  onPoolSizeChange,
  onResetToday,
  onClearArchive,
}) => {
  return (
    <Modal open={open} onClose={onClose} ariaLabel="Preferences">
      <div className="modal-header">
        <h2 className="modal-title">Preferences</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
          <CloseIcon size={16} />
        </button>
      </div>

      <div className="settings-group">
        <div className="setting-row">
          <div>
            <p className="setting-title">Appearance</p>
            <p className="setting-desc">Switch between warm Paper and Midnight Ink.</p>
          </div>
          <div className="segmented" role="group" aria-label="Theme">
            <button
              type="button"
              className={`segmented-btn${theme === 'paper' ? ' is-active' : ''}`}
              onClick={() => onThemeChange('paper')}
            >
              Paper
            </button>
            <button
              type="button"
              className={`segmented-btn${theme === 'ink' ? ' is-active' : ''}`}
              onClick={() => onThemeChange('ink')}
            >
              Ink
            </button>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <p className="setting-title">Daily random pool size</p>
            <p className="setting-desc">How many words to draw before you pick 5.</p>
          </div>
          <div className="segmented" role="group" aria-label="Daily pool size">
            {POOL_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                className={`segmented-btn${poolSize === size ? ' is-active' : ''}`}
                onClick={() => onPoolSizeChange(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <p className="setting-title">Reset today</p>
            <p className="setting-desc">Clear today’s chosen words and start a fresh draw.</p>
          </div>
          <button
            type="button"
            className="btn-danger"
            onClick={() => {
              onResetToday();
              onClose();
            }}
          >
            Reset today
          </button>
        </div>

        <div className="setting-row">
          <div>
            <p className="setting-title">Clear past archive</p>
            <p className="setting-desc">Remove previous days stored on this device.</p>
          </div>
          <button
            type="button"
            className="btn-danger"
            onClick={() => {
              onClearArchive();
              onClose();
            }}
          >
            Clear archive
          </button>
        </div>
      </div>

      <div className="modal-actions" style={{ marginTop: 24 }}>
        <button type="button" className="btn-primary" onClick={onClose}>
          Done
        </button>
      </div>
    </Modal>
  );
};
