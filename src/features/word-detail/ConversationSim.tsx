import React, { useEffect, useState } from "react";
import { PlayIcon, PlusIcon } from "../../shared/Icons";
import { SituationPicker } from "./SituationPicker";
import { ConversationMessages } from "./ConversationMessages";
import { SimulatorArena } from "../simulator/SimulatorArena";

type ConversationSimProps = {
  wordDetails: Word;
};

export const ConversationSim: React.FC<ConversationSimProps> = ({
  wordDetails,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const [situations, setSituations] = useState<string[]>([]);
  const [selectedSituation, setSelectedSituation] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [arenaOpen, setArenaOpen] = useState(false);

  const loadSituations = async () => {
    const list = await window.ConversationApi?.getRandomSituations(6);
    if (list) {
      setSituations(list);
      setSelectedSituation("");
    }
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");

    Promise.all([
      window.ConversationApi?.getConversationsByWordId(wordDetails.id),
      window.ConversationApi?.getRandomSituations(6),
    ]).then(([saved, randomList]) => {
      if (!mounted) return;
      const list = saved ?? [];
      setConversations(list);
      setActiveId(list[list.length - 1]?.conversationId ?? null);
      setShowPicker(list.length === 0);
      setSituations(randomList ?? []);
      setSelectedSituation("");
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [wordDetails.id]);

  const handleGenerate = async () => {
    if (!selectedSituation) return;
    setGenerating(true);
    setError("");

    const created = await window.ConversationApi?.getConversation(
      wordDetails.id,
      selectedSituation,
    );

    setGenerating(false);

    if (!created) {
      setError(
        "Could not generate conversation. Check your Gemini API key in Preferences and try again.",
      );
      return;
    }

    setConversations((prev) => [...prev, created]);
    setActiveId(created.conversationId);
    setShowPicker(false);
  };

  const activeConversation = conversations.find(
    (c) => c.conversationId === activeId,
  );

  return (
    <aside className="chat-panel">
      <div className="chat-header">
        <div>
          <h2 className="chat-title">Conversation</h2>
          <p className="chat-subtitle">
            Practice “{wordDetails.word}” in context
          </p>
        </div>

        <div className="chat-header-actions">
          {!showPicker && activeConversation && (
            <button
              type="button"
              className="conv-play-btn"
              onClick={() => setArenaOpen(true)}
            >
              <PlayIcon size={11} />
              Play Arena
            </button>
          )}
          {conversations.length > 0 && (
            <button
              type="button"
              className="btn-secondary conv-new-btn"
              onClick={() => {
                setShowPicker((prev) => !prev);
                setError("");
                if (!showPicker && situations.length === 0) {
                  loadSituations();
                }
              }}
            >
              {showPicker ? (
                "Cancel"
              ) : (
                <>
                  <PlusIcon size={12} />
                  New
                </>
              )}
            </button>
          )}
          <span className="chat-badge">Gemini</span>
        </div>
      </div>

      {!showPicker && conversations.length > 1 && (
        <div className="conv-tabs">
          {conversations.map((conv) => (
            <button
              key={conv.conversationId}
              type="button"
              className={`filter-chip${conv.conversationId === activeId ? " is-active" : ""}`}
              onClick={() => setActiveId(conv.conversationId)}
            >
              {conv.situation}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="sit-picker">
          <p className="sit-desc">Loading conversations…</p>
        </div>
      ) : showPicker || !activeConversation ? (
        <SituationPicker
          word={wordDetails.word}
          situations={situations}
          selectedSituation={selectedSituation}
          generating={generating}
          error={error}
          onSelect={setSelectedSituation}
          onShuffle={loadSituations}
          onGenerate={handleGenerate}
        />
      ) : (
        <ConversationMessages conversation={activeConversation} />
      )}

      {arenaOpen && activeConversation && (
        <SimulatorArena
          word={wordDetails.word}
          conversation={activeConversation}
          onClose={() => setArenaOpen(false)}
        />
      )}
    </aside>
  );
};
