import React, { useEffect, useState } from "react";
import { CloseIcon } from "../../shared/Icons";

type PreferencesModalProps = {
  open: boolean;
  appearance: "paper" | "ink";
  poolSize: 8 | 12 | 16;
  hasApiKey: boolean;
  onClose: () => void;
  onAppearanceChange: (mode: "paper" | "ink") => void;
  onPoolSizeChange: (count: 8 | 12 | 16) => void;
  onApiKeySaved: () => void;
};

export const PreferencesModal: React.FC<PreferencesModalProps> = ({
  open,
  appearance,
  poolSize,
  hasApiKey,
  onClose,
  onAppearanceChange,
  onPoolSizeChange,
  onApiKeySaved,
}) => {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) {
      setApiKey("");
      setStatus("");
    }
  }, [open]);

  if (!open) return null;

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await window.PreferencesApi?.setOrUpdateApiKey(apiKey);
    if (!res) return;
    if (!res.ok) {
      setStatus(res.reason);
      return;
    }
    setApiKey("");
    setStatus(res.updated ? "API key updated." : "API key saved.");
    onApiKeySaved();
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 className="modal-title">Preferences</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <CloseIcon size={15} />
          </button>
        </div>

        <div className="pref-row">
          <div>
            <p className="pref-title">Appearance</p>
            <p className="pref-desc">Paper light or Midnight Ink dark.</p>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn${appearance === "paper" ? " is-active" : ""}`}
              onClick={() => onAppearanceChange("paper")}
            >
              Paper
            </button>
            <button
              type="button"
              className={`segmented-btn${appearance === "ink" ? " is-active" : ""}`}
              onClick={() => onAppearanceChange("ink")}
            >
              Ink
            </button>
          </div>
        </div>

        <div className="pref-row">
          <div>
            <p className="pref-title">Daily random pool size</p>
            <p className="pref-desc">Words drawn before you choose 5.</p>
          </div>
          <div className="segmented">
            {([8, 12, 16] as const).map((count) => (
              <button
                key={count}
                type="button"
                className={`segmented-btn${poolSize === count ? " is-active" : ""}`}
                onClick={() => onPoolSizeChange(count)}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <form className="pref-form" onSubmit={handleSaveKey}>
          <label className="pref-title" htmlFor="gemini-key">
            Gemini API Key
          </label>
          <p className="pref-desc">
            {hasApiKey
              ? "A key is saved securely. Enter a new one to replace it."
              : "Stored encrypted with OS secure storage."}
          </p>
          <div className="pref-key-row">
            <input
              id="gemini-key"
              type="password"
              className="pref-input"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasApiKey ? "••••••••••••••••" : "AIza..."}
            />
            <button type="submit" className="btn-primary">
              Save
            </button>
          </div>
          {status && <p className="pref-status">{status}</p>}
        </form>
      </div>
    </div>
  );
};
