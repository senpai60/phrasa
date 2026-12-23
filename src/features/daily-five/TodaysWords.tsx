import React from "react";
import { useNavigate } from "react-router-dom";
import { useDailyFive } from "../../hooks/useDailyFive";

export const TodaysWords: React.FC = () => {
  const { todaysWords } = useDailyFive();
  const navigate = useNavigate();

  return (
    <section>
      <div className="pool-grid">
        {todaysWords.map((item) => (
          <article
            key={item.id}
            className="pool-card is-selected"
            onClick={() => navigate(`/word/${item.id}`)}
          >
            <div className="pool-card-top">
              <span className="word-pos-tag">{item.difficulty}</span>
            </div>

            <h3 className="pool-card-word">{item.word}</h3>
            <p className="pool-card-def">{item.meaning}</p>
            <p
              className="pool-card-def"
              style={{ marginTop: 8, fontStyle: "italic" }}
            >
              “{item.example}”
            </p>

            <div className="pool-card-footer">
              <span className="category-pill">{item.category[0]}</span>
            </div>
          </article>
        ))}
      </div>

      <p className="pool-limit-note">
        Today’s five words are locked. A fresh draw arrives tomorrow.
      </p>
    </section>
  );
};
