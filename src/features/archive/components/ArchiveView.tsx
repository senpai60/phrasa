import React, { useMemo, useState } from 'react';
import { ArchivedDay } from '../../daily-five';
import { WordEntry } from '../../word-pool';
import { ArrowRightIcon, CheckIcon, SearchIcon, formatShortDate } from '../../../shared';

interface ArchiveViewProps {
  archive: ArchivedDay[];
  streak: number;
  onInspectWord: (entry: WordEntry) => void;
  onGoToday: () => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  archive,
  streak,
  onInspectWord,
  onGoToday,
}) => {
  const [query, setQuery] = useState('');

  const totalWords = useMemo(
    () => archive.reduce((sum, day) => sum + day.words.length, 0),
    [archive]
  );

  const filteredArchive = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return archive;
    return archive
      .map((day) => ({
        ...day,
        words: day.words.filter(
          (w) =>
            w.word.toLowerCase().includes(trimmed) ||
            w.definition.toLowerCase().includes(trimmed) ||
            w.category.toLowerCase().includes(trimmed)
        ),
      }))
      .filter((day) => day.words.length > 0);
  }, [archive, query]);

  return (
    <section className="view-enter" aria-label="Archive of past daily five words">
      <div className="page-intro">
        <div>
          <div className="eyebrow">
            <span>Ledger</span>
            <span className="eyebrow-sep" />
            <span>{archive.length} {archive.length === 1 ? 'day' : 'days'} recorded</span>
          </div>
          <h1 className="page-title">Your word archive</h1>
          <p className="page-subtitle">
            Every day you commit five compulsory words, they are shelved here for quiet recall.
          </p>
        </div>
      </div>

      <div className="archive-stats">
        <div className="stat-card">
          <p className="stat-label">Days committed</p>
          <p className="stat-value">{archive.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Words collected</p>
          <p className="stat-value">{totalWords}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Current streak</p>
          <p className="stat-value">
            {streak}
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                color: 'var(--ink-muted)',
                marginLeft: 6,
              }}
            >
              {streak === 1 ? 'day' : 'days'}
            </span>
          </p>
        </div>
      </div>

      {archive.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-title">The shelf is still quiet</h2>
          <p className="empty-desc">
            Choose and commit your first five compulsory words from today’s random pool to start your ledger.
          </p>
          <button type="button" className="btn-primary" onClick={onGoToday}>
            Choose today’s five
            <ArrowRightIcon size={14} />
          </button>
        </div>
      ) : (
        <>
          <div className="search-wrap">
            <span className="search-icon">
              <SearchIcon size={15} />
            </span>
            <input
              type="search"
              className="search-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search past words, meanings, or tones…"
              aria-label="Search archived words"
            />
          </div>

          {filteredArchive.length === 0 ? (
            <div className="empty-state">
              <h2 className="empty-title">No matching words</h2>
              <p className="empty-desc">
                Nothing in your archive matches “{query}”. Try another term or clear the search.
              </p>
              <button type="button" className="btn-secondary" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          ) : (
            <div className="archive-list">
              {filteredArchive.map((day) => {
                const usedCount = day.words.filter((w) => day.usedIds.includes(w.id)).length;
                return (
                  <article key={day.dateKey} className="archive-day">
                    <div className="archive-day-head">
                      <span className="archive-date">{formatShortDate(day.dateKey)}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          color: usedCount === 5 ? 'var(--sage)' : 'var(--ink-muted)',
                        }}
                      >
                        {usedCount} / 5 used
                      </span>
                    </div>

                    <div className="archive-pill-row">
                      {day.words.map((entry) => {
                        const used = day.usedIds.includes(entry.id);
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            className={`archive-word-chip${used ? ' is-used' : ''}`}
                            onClick={() => onInspectWord(entry)}
                            title={entry.definition}
                          >
                            <span className="archive-word-name">{entry.word}</span>
                            <span className="archive-word-pos">{entry.partOfSpeech}</span>
                            {used && (
                              <span style={{ color: 'var(--sage)', display: 'inline-flex' }}>
                                <CheckIcon size={12} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
};
