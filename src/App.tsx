import { useEffect, useState } from "react";
import { Header } from "./features/header/Header";
import { CompulsoryTray } from "./features/daily-five/CompulsoryTray";
import { TodaysWords } from "./features/daily-five/TodaysWords";
import { WordPool } from "./features/words/WordPool";
import { TrackCalendar } from "./features/calendar/TrackCalendar";
import { ArchiveView } from "./features/archive/ArchiveView";
import { WordDetailView } from "./features/word-detail/WordDetailView";
import { DailyFiveProvider } from "./context/DailyFiveContext";
import { useDailyFive } from "./hooks/useDailyFive";

function AppContent() {
  const { locked, randomWords } = useDailyFive();
  const [activeTab, setActiveTab] = useState<"today" | "archive" | "detail">("today");
  const [archiveCount, setArchiveCount] = useState(0);

  useEffect(() => {
    window.ArchiveApi?.get().then((res) => {
      if (res?.ok) {
        setArchiveCount(res.days.length);
      }
    });
  }, [locked]);

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        archiveCount={archiveCount}
      />

      <main className="app-main">
        {activeTab === "archive" ? (
          <ArchiveView onCountChange={setArchiveCount} />
        ) : activeTab === "detail" ? (
          <WordDetailView />
        ) : (
          <div className="home-layout">
            <div className="home-primary">
              <div className="page-intro">
                <div>
                  <div className="eyebrow">
                    <span>
                      {new Date().toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <span className="eyebrow-sep" />
                    <span>
                      {locked
                        ? "Daily Five locked"
                        : `Random draw · ${randomWords.length} words`}
                    </span>
                  </div>
                  <h1 className="page-title">
                    {locked ? "Today’s five words" : "Choose five words for today"}
                  </h1>
                  <p className="page-subtitle">
                    {locked
                      ? "These five words are locked in for today. Carry them into your writing and conversations."
                      : "Browse today’s random draw and pick exactly five compulsory words to lock in for the day."}
                  </p>
                </div>
              </div>

              {locked ? (
                <TodaysWords />
              ) : (
                <>
                  <CompulsoryTray />
                  <WordPool />
                </>
              )}
            </div>

            <TrackCalendar />
          </div>
        )}
      </main>

      <footer className="app-footer">
        PHARASA · FIVE COMPULSORY WORDS, ONE QUIET DAY AT A TIME
      </footer>
    </div>
  );
}

function App() {
  return (
    <DailyFiveProvider>
      <AppContent />
    </DailyFiveProvider>
  );
}

export default App;
