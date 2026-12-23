import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, VolumeIcon } from "../../shared/Icons";
import { useWordDetailContext } from "../../context/WordDetailContext";
import { ConversationSim } from "./ConversationSim";

export const WordDetailView: React.FC = () => {
  const { wordId } = useParams<{ wordId: string }>();
  const navigate = useNavigate();
  const { wordDetails, getWordDetails } = useWordDetailContext();

  useEffect(() => {
    if (wordId) {
      getWordDetails(wordId);
    }
  }, [wordId, getWordDetails]);

  if (!wordDetails || wordDetails.id !== wordId) {
    return (
      <section className="detail-page">
        <div className="detail-topbar">
          <button
            type="button"
            className="btn-ghost detail-back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon size={14} />
            Back to words
          </button>
        </div>
        <div className="detail-card">
          <p className="detail-meaning">Loading word details…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="detail-page">
      <div className="detail-topbar">
        <button
          type="button"
          className="btn-ghost detail-back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon size={14} />
          Back to words
        </button>
      </div>

      <div className="detail-layout">
        {/* Left: Word Details */}
        <article className="detail-card">
          <div className="detail-meta-row">
            <span className="word-pos-tag">{wordDetails.difficulty}</span>
            <div className="detail-categories">
              {wordDetails.category.map((tag) => (
                <span key={tag} className="category-pill">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="detail-word-row">
            <h1 className="detail-word">{wordDetails.word}</h1>
            <button type="button" className="icon-btn" title="Pronounce">
              <VolumeIcon size={16} />
            </button>
          </div>

          <div className="detail-section">
            <span className="detail-label">Meaning</span>
            <p className="detail-meaning">{wordDetails.meaning}</p>
          </div>

          <div className="detail-section">
            <span className="detail-label">Example</span>
            <blockquote className="detail-example">
              “{wordDetails.example}”
            </blockquote>
          </div>

          <div className="detail-section">
            <label className="detail-label" htmlFor="word-note">
              Personal note
            </label>
            <textarea
              id="word-note"
              className="detail-note"
              rows={3}
              placeholder="Write a sentence or context where you used this word…"
            />
          </div>
        </article>

        {/* Right: Conversation Simulator */}
        <ConversationSim wordDetails={wordDetails} />
      </div>
    </section>
  );
};
