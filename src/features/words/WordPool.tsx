import React, { useEffect } from "react";
import { PlusIcon, ShuffleIcon } from "../../shared/Icons";
import { WordCard } from "./WordCard";
import { useDailyFive } from "../../hooks/useDailyFive";

const FILTERS = ["All", "General", "Professional", "Communication", "Emotions"];

const SAMPLE_WORDS = [
  {
    id: "1",
    word: "Abundant",
    meaning: "Available in large quantities.",
    difficulty: "medium" as const,
    category: ["general"],
    selected: true,
  },
  {
    id: "2",
    word: "Authentic",
    meaning: "Genuine and not fake.",
    difficulty: "medium" as const,
    category: ["personality"],
    selected: true,
  },
  {
    id: "3",
    word: "Clarify",
    meaning: "To make something easier to understand.",
    difficulty: "medium" as const,
    category: ["communication"],
    selected: true,
  },
  {
    id: "4",
    word: "Adapt",
    meaning: "To adjust to new conditions.",
    difficulty: "easy" as const,
    category: ["professional"],
  },
  {
    id: "5",
    word: "Benevolent",
    meaning: "Kind and generous towards others.",
    difficulty: "hard" as const,
    category: ["emotions"],
  },
  {
    id: "6",
    word: "Consistent",
    meaning: "Doing something regularly without frequent changes.",
    difficulty: "medium" as const,
    category: ["professional"],
  },
  {
    id: "7",
    word: "Contemplate",
    meaning: "To think deeply about something.",
    difficulty: "hard" as const,
    category: ["general"],
  },
  {
    id: "8",
    word: "Curious",
    meaning: "Eager to learn or know something.",
    difficulty: "easy" as const,
    category: ["personality"],
  },
];

export const WordPool: React.FC = () => {
  const { randomWords, shuffleBatch } = useDailyFive();
  useEffect(() => {
    shuffleBatch();
  }, []);
  return (
    <section>
      <div className="pool-toolbar">
        <div className="chip-group">
          {FILTERS.map((label, index) => (
            <button
              key={label}
              type="button"
              className={`filter-chip${index === 0 ? " is-active" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="toolbar-actions">
          <button
            onClick={shuffleBatch}
            type="button"
            className="btn-secondary"
          >
            <ShuffleIcon size={13} />
            Shuffle pool
          </button>
          <button type="button" className="btn-secondary">
            <PlusIcon size={13} />
            Add word
          </button>
        </div>
      </div>

      <div className="pool-grid">
        {randomWords.map((item) => (
          <WordCard key={item.id} wordItem={item} />
        ))}
      </div>

      <p className="pool-limit-note">
        Tap any card to claim a slot. All 5 slots must be filled before
        committing today’s set.
      </p>
    </section>
  );
};
