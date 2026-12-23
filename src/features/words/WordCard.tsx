import React from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckIcon,
  ExpandIcon,
  PlusIcon,
  VolumeIcon,
} from "../../shared/Icons";
import { useDailyFive } from "../../hooks/useDailyFive";

type WordCardProps = {
  wordItem: Word;
};

export const WordCard: React.FC<WordCardProps> = ({ wordItem }) => {
  const { selectedWords, selectWordInBatch } = useDailyFive();
  const navigate = useNavigate();

  const selected = selectedWords.some((w) => w.id === wordItem.id);

  return (
    <article
      onClick={() => selectWordInBatch(wordItem)}
      className={`pool-card${selected ? " is-selected" : ""}`}
    >
      <div className="pool-card-top">
        <span className="word-pos-tag">{wordItem.difficulty}</span>
        <span className="select-ring">
          {selected ? <CheckIcon size={13} /> : <PlusIcon size={13} />}
        </span>
      </div>

      <h3 className="pool-card-word">{wordItem.word}</h3>
      <p className="pool-card-def">{wordItem.meaning}</p>

      <div className="pool-card-footer">
        <span className="category-pill">{wordItem.category[0]}</span>

        <div className="card-inline-actions">
          <button type="button" className="mini-icon-btn" title="Pronounce">
            <VolumeIcon size={13} />
          </button>
          <button
            type="button"
            className="mini-icon-btn"
            title="Details"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/word/${wordItem.id}`);
            }}
          >
            <ExpandIcon size={12} />
          </button>
        </div>
      </div>
    </article>
  );
};
