import React, { useMemo, useState } from 'react';
import { AppHeader, AppTab } from './AppHeader';
import { WordCategoryFilter, WordEntry, WordPoolGrid } from '../features/word-pool';
import {
  CompulsoryTray,
  DailyFiveView,
  FocusWordModal,
  REQUIRED_WORD_COUNT,
  useDailyState,
} from '../features/daily-five';
import { CustomWordModal } from '../features/custom-word';
import { ArchiveView } from '../features/archive';
import { SettingsModal } from '../features/settings';
import { TrackCalendar } from '../features/calendar';
import { computeStreak, formatEditorialDate } from '../shared';

export const App: React.FC = () => {
  const {
    theme,
    poolSize,
    daily,
    archive,
    pool,
    selectedWords,
    toggleDraftWord,
    clearDraft,
    shufflePool,
    commitDailyFive,
    reopenSelection,
    toggleUsedWord,
    updateWordNote,
    addCustomWord,
    toggleTheme,
    setTheme,
    setPoolSize,
    resetToday,
    clearArchive,
  } = useDailyState();

  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [categoryFilter, setCategoryFilter] = useState<WordCategoryFilter>('All');
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focusWord, setFocusWord] = useState<WordEntry | null>(null);
  const [focusContext, setFocusContext] = useState<'pool' | 'daily' | 'archive'>('pool');

  const streak = useMemo(
    () =>
      computeStreak(
        archive.map((d) => d.dateKey),
        daily.dateKey
      ),
    [archive, daily.dateKey]
  );

  const openFocus = (entry: WordEntry, context: 'pool' | 'daily' | 'archive') => {
    setFocusContext(context);
    setFocusWord(entry);
  };

  const dailyFocusIndex = useMemo(() => {
    if (!focusWord || focusContext !== 'daily') return -1;
    return daily.committedWords.findIndex((w) => w.id === focusWord.id);
  }, [focusWord, focusContext, daily.committedWords]);

  const handleDailyNavigate = (delta: number) => {
    if (dailyFocusIndex < 0 || daily.committedWords.length === 0) return;
    const nextIndex =
      (dailyFocusIndex + delta + daily.committedWords.length) % daily.committedWords.length;
    setFocusWord(daily.committedWords[nextIndex]);
  };

  return (
    <div className="app-shell">
      <AppHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        archiveCount={archive.length}
        streak={streak}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="app-main">
        {activeTab === 'today' ? (
          <div key={daily.committed ? 'daily-locked' : 'daily-select'} className="home-layout view-enter">
            <div className="home-primary">
              <div className="page-intro">
                <div>
                  <div className="eyebrow">
                    <span>{formatEditorialDate(daily.dateKey)}</span>
                    <span className="eyebrow-sep" />
                    <span>{daily.committed ? 'Daily Five locked' : `Random draw · ${pool.length} words`}</span>
                  </div>
                  <h1 className="page-title">
                    {daily.committed
                      ? 'Today’s five words'
                      : 'Choose five words for today'}
                  </h1>
                  <p className="page-subtitle">
                    {daily.committed
                      ? 'Carry these five through your conversations and writing. Mark each one off as it becomes yours.'
                      : 'Browse today’s random draw and pick exactly five compulsory words to lock in for the day.'}
                  </p>
                </div>
              </div>

              {daily.committed ? (
                <DailyFiveView
                  words={daily.committedWords}
                  usedIds={daily.usedIds}
                  notes={daily.notes}
                  onToggleUsed={toggleUsedWord}
                  onNoteChange={updateWordNote}
                  onFocusWord={(entry) => openFocus(entry, 'daily')}
                  onReopenSelection={reopenSelection}
                />
              ) : (
                <>
                  <CompulsoryTray
                    selectedWords={selectedWords}
                    onRemoveWord={toggleDraftWord}
                    onClearAll={clearDraft}
                    onCommit={commitDailyFive}
                  />

                  <WordPoolGrid
                    words={pool}
                    selectedIds={daily.draftIds}
                    activeFilter={categoryFilter}
                    onFilterChange={setCategoryFilter}
                    onToggleWord={toggleDraftWord}
                    onPeekWord={(entry) => openFocus(entry, 'pool')}
                    onShuffle={shufflePool}
                    onOpenCustomModal={() => setCustomModalOpen(true)}
                  />
                </>
              )}
            </div>

            <TrackCalendar
              todayKey={daily.dateKey}
              archive={archive}
              streak={streak}
              todayCommitted={daily.committed}
              todayDraftCount={daily.draftIds.length}
              todayUsedCount={
                daily.committedWords.filter((w) => daily.usedIds.includes(w.id)).length
              }
              onInspectWord={(entry) => openFocus(entry, 'archive')}
              onOpenArchive={() => setActiveTab('archive')}
            />
          </div>
        ) : (
          <ArchiveView
            archive={archive}
            streak={streak}
            onInspectWord={(entry) => openFocus(entry, 'archive')}
            onGoToday={() => setActiveTab('today')}
          />
        )}
      </main>

      <footer className="app-footer">
        PHARASA · FIVE COMPULSORY WORDS, ONE QUIET DAY AT A TIME
      </footer>

      <FocusWordModal
        entry={focusWord}
        onClose={() => setFocusWord(null)}
        selectionMode={
          focusContext === 'pool' && focusWord && !daily.committed
            ? {
                selected: daily.draftIds.includes(focusWord.id),
                selectionFull: daily.draftIds.length >= REQUIRED_WORD_COUNT,
                onToggle: toggleDraftWord,
              }
            : undefined
        }
        navigation={
          focusContext === 'daily' && dailyFocusIndex >= 0
            ? {
                index: dailyFocusIndex,
                total: daily.committedWords.length,
                onPrev: () => handleDailyNavigate(-1),
                onNext: () => handleDailyNavigate(1),
              }
            : undefined
        }
      />

      <CustomWordModal
        open={customModalOpen}
        canAutoSelect={!daily.committed && daily.draftIds.length < REQUIRED_WORD_COUNT}
        onClose={() => setCustomModalOpen(false)}
        onAdd={addCustomWord}
      />

      <SettingsModal
        open={settingsOpen}
        theme={theme}
        poolSize={poolSize}
        onClose={() => setSettingsOpen(false)}
        onThemeChange={setTheme}
        onPoolSizeChange={setPoolSize}
        onResetToday={resetToday}
        onClearArchive={clearArchive}
      />
    </div>
  );
};
