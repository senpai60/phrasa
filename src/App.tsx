import { Header } from "./features/header/Header";
import { CompulsoryTray } from "./features/daily-five/CompulsoryTray";
import { WordPool } from "./features/words/WordPool";
import { TrackCalendar } from "./features/calendar/TrackCalendar";
import { DailyFiveProvider } from "./context/DailyFiveContext";

function App() {
  return (
    <DailyFiveProvider>
      <div className="app-shell">
      <Header />

      <main className="app-main">
        <div className="home-layout">
          <div className="home-primary">
            <div className="page-intro">
              <div>
                <div className="eyebrow">
                  <span>Tuesday, December 22</span>
                  <span className="eyebrow-sep" />
                  <span>Random draw · 8 words</span>
                </div>
                <h1 className="page-title">Choose five words for today</h1>
                <p className="page-subtitle">
                  Browse today’s random draw and pick exactly five compulsory
                  words to lock in for the day.
                </p>
              </div>
            </div>

            <CompulsoryTray />
            <WordPool />
          </div>

          <TrackCalendar />
        </div>
      </main>

      <footer className="app-footer">
        PHARASA · FIVE COMPULSORY WORDS, ONE QUIET DAY AT A TIME
      </footer>
      </div>
    </DailyFiveProvider>
  );
}

export default App;
