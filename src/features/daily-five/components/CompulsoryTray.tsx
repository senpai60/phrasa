import React from 'react';
import { WordEntry } from '../../word-pool';
import { REQUIRED_WORD_COUNT } from '../types';
import { ArrowRightIcon, CloseIcon } from '../../../shared';

interface CompulsoryTrayProps {
  selectedWords: WordEntry[];
  onRemoveWord: (entry: WordEntry) => void;
  onClearAll: () => void;
  onCommit: () => void;
}

export const CompulsoryTray: React.FC<CompulsoryTrayProps> = ({
  selectedWords,
  onRemoveWord,
  onClearAll,
  onCommit,
}) => {
  const count = selectedWords.length;
  const remaining = REQUIRED_WORD_COUNT - count;
  const isReady = remaining === 0;

  return (
    <section
      className={`tray-card${isReady ? ' is-ready' : ''}`}
      aria-label="Compulsory five-word selection tray"
    >
      <div className="tray-left">
        <div className="tray-meta">
          <div className="tray-label">
            <span>Today’s compulsory five</span>
            <span className={`tray-count${isReady ? ' is-full' : ''}`}>
              {count} / {REQUIRED_WORD_COUNT}
            </span>
          </div>
          <span className="tray-hint">
            {isReady ? 'Ready to lock in' : `${remaining} required to continue`}
          </span>
        </div>

        <div className="tray-slots">
          {Array.from({ length: REQUIRED_WORD_COUNT }, (_, index) => {
            const entry = selectedWords[index];
            if (entry) {
              return (
                <div key={entry.id} className="tray-slot is-filled" title={entry.word}>
                  <span className="tray-slot-text">{entry.word}</span>
                  <button
                    type="button"
                    className="tray-slot-remove"
                    aria-label={`Remove ${entry.word}`}
                    onClick={() => onRemoveWord(entry)}
                  >
                    <CloseIcon size={11} />
                  </button>
                </div>
              );
            }
            return (
              <div key={`empty-${index}`} className="tray-slot" aria-hidden="true">
                <span className="tray-slot-num">0{index + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="tray-actions">
        {count > 0 && (
          <button type="button" className="btn-ghost" onClick={onClearAll}>
            Clear
          </button>
        )}
        <button
          type="button"
          className="btn-primary"
          disabled={!isReady}
          onClick={onCommit}
        >
          {isReady ? (
            <>
              Commit 5 words
              <ArrowRightIcon size={14} />
            </>
          ) : (
            `Choose ${remaining} more`
          )}
        </button>
      </div>
    </section>
  );
};
