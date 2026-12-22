import React from 'react';
import { WordCategoryFilter, WordEntry } from '../types';
import { WordPoolCard } from './WordPoolCard';
import { PlusIcon, ShuffleIcon } from '../../../shared';

const CATEGORY_FILTERS: WordCategoryFilter[] = ['All', 'Literary', 'Sharp', 'Calm', 'Abstract'];

interface WordPoolGridProps {
  words: WordEntry[];
  selectedIds: string[];
  activeFilter: WordCategoryFilter;
  onFilterChange: (filter: WordCategoryFilter) => void;
  onToggleWord: (entry: WordEntry) => void;
  onPeekWord: (entry: WordEntry) => void;
  onShuffle: () => void;
  onOpenCustomModal: () => void;
}

export const WordPoolGrid: React.FC<WordPoolGridProps> = ({
  words,
  selectedIds,
  activeFilter,
  onFilterChange,
  onToggleWord,
  onPeekWord,
  onShuffle,
  onOpenCustomModal,
}) => {
  const selectedSet = new Set(selectedIds);
  const selectionFull = selectedIds.length >= 5;

  const visibleWords =
    activeFilter === 'All'
      ? words
      : words.filter((entry) => entry.category === activeFilter);

  return (
    <section aria-label="Today's random word pool">
      <div className="pool-toolbar">
        <div className="chip-group" role="tablist" aria-label="Filter words by tone">
          {CATEGORY_FILTERS.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeFilter === category}
              className={`filter-chip${activeFilter === category ? ' is-active' : ''}`}
              onClick={() => onFilterChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onShuffle}
            title="Shuffle unselected words while keeping your picks"
          >
            <ShuffleIcon size={13} />
            Shuffle pool
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onOpenCustomModal}
          >
            <PlusIcon size={13} />
            Add word
          </button>
        </div>
      </div>

      {visibleWords.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-title">No {activeFilter.toLowerCase()} words in this draw</h3>
          <p className="empty-desc">
            Switch back to all tones or shuffle the pool for a fresh set of random words.
          </p>
          <button type="button" className="btn-secondary" onClick={() => onFilterChange('All')}>
            Show all words
          </button>
        </div>
      ) : (
        <div className="pool-grid">
          {visibleWords.map((entry) => (
            <WordPoolCard
              key={entry.id}
              entry={entry}
              selected={selectedSet.has(entry.id)}
              selectionFull={selectionFull}
              onToggle={onToggleWord}
              onPeek={onPeekWord}
            />
          ))}
        </div>
      )}

      <p className="pool-limit-note">
        {selectionFull
          ? 'All 5 compulsory slots are filled. Tap any selected word to swap, or commit your set above.'
          : 'Tap any card to claim a slot. All 5 slots must be filled before committing today’s set.'}
      </p>
    </section>
  );
};
