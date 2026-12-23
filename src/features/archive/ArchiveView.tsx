import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type ArchiveViewProps = {
  onCountChange?: (count: number) => void;
};

function formatDateLabel(dateKey: string) {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return dateKey;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({ onCountChange }) => {
  const [days, setDays] = useState<ArchiveDay[]>([]);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    window.ArchiveApi?.get().then((res) => {
      if (!res?.ok) return;
      setDays(res.days);
      onCountChange?.(res.days.length);
    });
  }, [onCountChange]);

  const trimmed = query.trim().toLowerCase();
  const visibleDays = trimmed
    ? days
        .map((day) => ({
          ...day,
          words: day.words.filter(
            (w) =>
              w.word.toLowerCase().includes(trimmed) ||
              w.meaning.toLowerCase().includes(trimmed) ||
              w.category.some((c) => c.toLowerCase().includes(trimmed)),
          ),
        }))
        .filter((day) => day.words.length > 0)
    : days;

  const totalWords = days.reduce((sum, day) => sum + day.words.length, 0);

  return (
    <section className="archive-page">
      <div className="page-intro">
        <div>
          <div className="eyebrow">
            <span>Ledger</span>
            <span className="eyebrow-sep" />
            <span>
              {days.length} {days.length === 1 ? "day" : "days"} · {totalWords}{" "}
              words
            </span>
          </div>
          <h1 className="page-title">Your word archive</h1>
          <p className="page-subtitle">
            Every day you lock five words is saved here for quiet review.
          </p>
        </div>
      </div>

      {days.length === 0 ? (
        <div className="archive-empty">
          <h2 className="archive-empty-title">No past days yet</h2>
          <p className="page-subtitle">
            Commit today’s five compulsory words to start your ledger.
          </p>
        </div>
      ) : (
        <>
          <input
            type="search"
            className="archive-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search past words, meanings, or categories..."
          />

          <div className="archive-list">
            {visibleDays.map((day) => (
              <article key={day.date} className="archive-day">
                <div className="archive-day-head">
                  <span className="archive-date">
                    {formatDateLabel(day.date)}
                  </span>
                  <span className="archive-count">
                    {day.words.length} words
                  </span>
                </div>

                {day.words.length === 0 ? (
                  <p className="pref-desc">No matching words for this entry.</p>
                ) : (
                  <div className="archive-words">
                    {day.words.map((word) => (
                      <button
                        key={word.id}
                        type="button"
                        className="archive-word-chip"
                        onClick={() => navigate(`/word/${word.id}`)}
                      >
                        <span className="archive-word-name">{word.word}</span>
                        <span className="archive-word-meta">
                          {word.difficulty}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
