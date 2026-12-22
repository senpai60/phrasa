import { Header } from './components/Header';
import { CompulsoryTray } from './components/CompulsoryTray';
import { WordPool } from './components/WordPool';
import { TrackCalendar } from './components/TrackCalendar';

function App() {
  return (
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
                  Browse today’s random draw and pick exactly five compulsory words to lock in for the day.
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
  );
}

export default App;
