import React, { useEffect, useRef, useState } from "react";
import { CloseIcon, FileTextIcon, UploadIcon, VolumeIcon } from "../../shared/Icons";
import { NEURAL_VOICES } from "../../shared/voices";

type PreferencesModalProps = {
  open: boolean;
  appearance: "paper" | "ink";
  poolSize: 8 | 12 | 16;
  ttsVoice: TtsVoice;
  hasApiKey: boolean;
  resumeFileName: string;
  linkedinFileName: string;
  onClose: () => void;
  onAppearanceChange: (mode: "paper" | "ink") => void;
  onPoolSizeChange: (count: 8 | 12 | 16) => void;
  onTtsVoiceChange: (voice: TtsVoice) => void;
  onResumeFileChange: (fileName: string) => void;
  onLinkedinFileChange: (fileName: string) => void;
  onApiKeySaved: () => void;
};

export const PreferencesModal: React.FC<PreferencesModalProps> = ({
  open,
  appearance,
  poolSize,
  ttsVoice,
  hasApiKey,
  resumeFileName,
  linkedinFileName,
  onClose,
  onAppearanceChange,
  onPoolSizeChange,
  onTtsVoiceChange,
  onResumeFileChange,
  onLinkedinFileChange,
  onApiKeySaved,
}) => {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!open) {
      setApiKey("");
      setStatus("");
      setPreviewing(false);
      audioRef.current?.pause();
      audioRef.current = null;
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

  const handlePreviewVoice = async () => {
    setPreviewing(true);
    setStatus("");
    audioRef.current?.pause();

    const sample =
      ttsVoice === "en-IN-NeerjaExpressiveNeural"
        ? "Hey! I'm Neerja. Ready to practice your daily five words?"
        : ttsVoice === "en-GB-RyanNeural"
        ? "Hey! I'm Ryan. Ready to practice your daily five words?"
        : "Hey! I'm Guy. Ready to practice your daily five words?";

    const res = await window.TtsApi?.synthesize(sample, {
      voice: ttsVoice,
      rate: 1.08,
    });
    setPreviewing(false);

    if (!res || !res.ok) {
      setStatus(res?.reason || "Could not preview voice.");
      return;
    }

    const audio = new Audio(`data:${res.mimeType};base64,${res.audioBase64}`);
    audioRef.current = audio;
    audio.play().catch(() => {});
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

        <div className="pref-voice-block">
          <div className="pref-voice-head">
            <div>
              <p className="pref-title">AI Voice (Neural TTS)</p>
              <p className="pref-desc">Used automatically in the Arena.</p>
            </div>
            <button
              type="button"
              className="btn-secondary pref-preview-btn"
              disabled={previewing}
              onClick={handlePreviewVoice}
            >
              <VolumeIcon size={12} />
              {previewing ? "Loading…" : "Preview"}
            </button>
          </div>
          <div className="pref-voice-grid">
            {NEURAL_VOICES.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`pref-voice-chip${ttsVoice === v.id ? " is-active" : ""}`}
                onClick={() => onTtsVoiceChange(v.id)}
              >
                <strong>{v.label}</strong>
                <span>{v.region}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pref-voice-block">
          <div>
            <p className="pref-title">Interview Documents (PDF)</p>
            <p className="pref-desc">
              Resume &amp; LinkedIn profile PDFs for future AI interview practice.
            </p>
          </div>
          <div className="pref-upload-list">
            <label className="pref-upload-row">
              <span className="pref-upload-info">
                <FileTextIcon size={14} />
                <span className="pref-upload-text">
                  <strong>Resume PDF</strong>
                  <span>{resumeFileName || "No file chosen"}</span>
                </span>
              </span>
              <span className="btn-secondary pref-upload-btn">
                <UploadIcon size={12} />
                {resumeFileName ? "Replace" : "Upload"}
              </span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="pref-file-hidden"
                onChange={(e) =>
                  onResumeFileChange(e.target.files?.[0]?.name ?? "")
                }
              />
            </label>

            <label className="pref-upload-row">
              <span className="pref-upload-info">
                <FileTextIcon size={14} />
                <span className="pref-upload-text">
                  <strong>LinkedIn Profile PDF</strong>
                  <span>{linkedinFileName || "No file chosen"}</span>
                </span>
              </span>
              <span className="btn-secondary pref-upload-btn">
                <UploadIcon size={12} />
                {linkedinFileName ? "Replace" : "Upload"}
              </span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="pref-file-hidden"
                onChange={(e) =>
                  onLinkedinFileChange(e.target.files?.[0]?.name ?? "")
                }
              />
            </label>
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
