import React from 'react';
import { WordEntry } from '../../word-pool';
import { DailyWordRow } from './DailyWordRow';
import { REQUIRED_WORD_COUNT } from '../types';
import { CheckIcon, RotateCcwIcon } from '../../../shared';

interface DailyFiveViewProps {
  words: WordEntry[];
  usedIds: string[];
  notes: Record<string, string>;
  onToggleUsed: (wordId: string) => void;
  onNoteChange: (wordId: string, note: string) => void;
  onFocusWord: (entry: WordEntry) => void;
  onReopenSelection: () => void;
}

export const DailyFiveView: React.FC<DailyFiveViewProps> = ({
  words,
  usedIds,
  notes,
  onToggleUsed,
  onNoteChange,
  onFocusWord,
  onReopenSelection,
}) => {
  const usedCount = words.filter((w) => usedIds.includes(w.id)).length;
  const allUsed = usedCount === REQUIRED_WORD_COUNT;
  const progressPct = (usedCount / REQUIRED_WORD_COUNT) * 100;

  return (
    <section aria-label="Today's committed five words">
      {allUsed && (
        <div className="complete-banner" role="status">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <CheckIcon size={15} />
            You’ve woven all five words into today. Quietly saved to your Archive.
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>5 / 5</span>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div className="daily-progress-bar">
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="progress-label">
            {usedCount} / {REQUIRED_WORD_COUNT} used today
          </span>
        </div>

        <button type="button" className="btn-ghost" onClick={onReopenSelection}>
          <RotateCcwIcon size={12} />
          Re-choose today’s 5
        </button>
      </div>

      <div className="daily-list">
        {words.map((entry, idx) => (
          <DailyWordRow
            key={entry.id}
            index={idx}
            entry={entry}
            used={usedIds.includes(entry.id)}
            note={notes[entry.id] ?? ''}
            onToggleUsed={onToggleUsed}
            onNoteChange={onNoteChange}
            onFocus={onFocusWord}
          />
        ))}
      </div>

      <div className="daily-footer-bar">
        <p className="daily-footer-note">
          Click any word to open distraction-free reading mode. A fresh random pool arrives tomorrow.
        </p>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            color: 'var(--ink-muted)',
          }}
        >
          Locked for today
        </span>
      </div>
    </section>
  );
};
