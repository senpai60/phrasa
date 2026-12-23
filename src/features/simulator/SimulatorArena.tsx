import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  FlameIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SlidersIcon,
  VolumeIcon,
  VolumeOffIcon,
} from "../../shared/Icons";
import {
  SPEED_PRESETS,
  SpeedMode,
  getSpeakSeconds,
  playCue,
} from "./speakingTime";
import { DEFAULT_TTS_VOICE, NEURAL_VOICES } from "../../shared/voices";
import "./simulator.css";

type Phase = "idle" | "red" | "green" | "done";
type RoundOutcome = "hit" | "missed";

type SimulatorArenaProps = {
  word: string;
  conversation: Conversation;
  onClose: () => void;
};

const RING_RADIUS = 47;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const WAVE_BARS = [0.1, 0.32, 0.55, 0.18, 0.42, 0.05, 0.62, 0.25, 0.48];
const CONFETTI_COLORS = ["#34e095", "#ffd369", "#ff7a70", "#f3efe6", "#7bf7be"];

function highlightTargetWord(text: string, target: string) {
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const splitRegex = new RegExp(`(\\b${escaped}\\w*\\b)`, "gi");
  const matchRegex = new RegExp(`^${escaped}\\w*$`, "i");
  const parts = text.split(splitRegex);
  return parts.map((part, idx) =>
    matchRegex.test(part) ? (
      <mark key={idx} className="arena-target-mark">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

export const SimulatorArena: React.FC<SimulatorArenaProps> = ({
  word,
  conversation,
  onClose,
}) => {
  const total = conversation.sentences.length;

  // Game state
  const [phase, setPhase] = useState<Phase>("idle");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [waitingManual, setWaitingManual] = useState(false);

  // Timer state
  const [durationSec, setDurationSec] = useState(6);
  const [timeLeftMs, setTimeLeftMs] = useState(6000);

  // Scoring state
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<number, RoundOutcome>>({});
  const [burstText, setBurstText] = useState<{ id: number; text: string } | null>(
    null,
  );

  // Options state
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [speed, setSpeed] = useState<SpeedMode>("flow");
  const [extraBuffer, setExtraBuffer] = useState(0);
  const [muted, setMuted] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [blindListening, setBlindListening] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [ttsVoice, setTtsVoice] = useState<TtsVoice>(DEFAULT_TTS_VOICE);

  const fallbackTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakRequestIdRef = useRef(0);
  const burstIdRef = useRef(0);
  // Pre-fetched MP3 audio data URLs keyed by `${index}:${voice}:${speed}` for instant 0ms playback
  const audioCacheRef = useRef<Map<string, Promise<string | null>>>(new Map());

  // Load saved Microsoft Neural TTS voice from Preferences
  useEffect(() => {
    window.PreferencesApi?.get().then((res) => {
      if (res?.ok && res.preferences.ttsVoice) {
        setTtsVoice(res.preferences.ttsVoice);
      }
    });
  }, []);

  const getCachedAudioUrl = useCallback(
    (index: number, voice: TtsVoice, mode: SpeedMode): Promise<string | null> => {
      const text = conversation.sentences[index]?.red;
      if (!text || !window.TtsApi) return Promise.resolve(null);

      const key = `${index}:${voice}:${mode}`;
      const existing = audioCacheRef.current.get(key);
      if (existing) return existing;

      const promise = window.TtsApi.synthesize(text, {
        voice,
        rate: SPEED_PRESETS[mode].voiceRate,
      })
        .then((res) => {
          if (!res?.ok) {
            audioCacheRef.current.delete(key);
            return null;
          }
          return `data:${res.mimeType};base64,${res.audioBase64}`;
        })
        .catch(() => {
          audioCacheRef.current.delete(key);
          return null;
        });

      audioCacheRef.current.set(key, promise);
      return promise;
    },
    [conversation.sentences],
  );

  // Pre-fetch current + next round audio so Red Light starts instantly with zero gap
  useEffect(() => {
    if (muted) return;
    if (phase === "idle") {
      void getCachedAudioUrl(0, ttsVoice, speed);
      void getCachedAudioUrl(1, ttsVoice, speed);
    } else if (phase === "red" || phase === "green") {
      if (currentIndex + 1 < total) {
        void getCachedAudioUrl(currentIndex + 1, ttsVoice, speed);
      }
      if (currentIndex + 2 < total) {
        void getCachedAudioUrl(currentIndex + 2, ttsVoice, speed);
      }
    }
  }, [phase, currentIndex, total, ttsVoice, speed, muted, getCachedAudioUrl]);

  const stopSpeechAndTimers = useCallback(() => {
    speakRequestIdRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  // Ensure complete cleanup when leaving Arena
  useEffect(() => {
    return () => stopSpeechAndTimers();
  }, [stopSpeechAndTimers]);

  const currentPair = conversation.sentences[currentIndex];
  const prevPair = currentIndex > 0 ? conversation.sentences[currentIndex - 1] : null;
  const nextPair =
    currentIndex + 1 < total ? conversation.sentences[currentIndex + 1] : null;

  const triggerBurst = useCallback((text: string) => {
    burstIdRef.current += 1;
    const id = burstIdRef.current;
    setBurstText({ id, text });
    window.setTimeout(() => {
      setBurstText((prev) => (prev?.id === id ? null : prev));
    }, 1100);
  }, []);

  const enterGreenPhase = useCallback(
    (index: number) => {
      const line = conversation.sentences[index]?.green ?? "";
      const sec = getSpeakSeconds(line, speed, extraBuffer);
      setDurationSec(sec);
      setTimeLeftMs(sec * 1000);
      setWaitingManual(false);
      setPhase("green");
      if (sfxEnabled) playCue("green");
    },
    [conversation.sentences, speed, extraBuffer, sfxEnabled],
  );

  const speakRedLine = useCallback(
    (text: string, onFinished: () => void) => {
      stopSpeechAndTimers();
      const requestId = speakRequestIdRef.current;

      if (muted) {
        const readMs = Math.max(1800, getSpeakSeconds(text, speed, 0) * 650);
        fallbackTimerRef.current = window.setTimeout(onFinished, readMs);
        return;
      }

      const fallbackToBrowserSpeech = () => {
        if (requestId !== speakRequestIdRef.current) return;
        const synth =
          typeof window !== "undefined" && "speechSynthesis" in window
            ? window.speechSynthesis
            : null;
        if (!synth) {
          fallbackTimerRef.current = window.setTimeout(onFinished, 2400);
          return;
        }
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang =
            ttsVoice === "en-IN-NeerjaExpressiveNeural"
              ? "en-IN"
              : ttsVoice === "en-GB-RyanNeural"
              ? "en-GB"
              : "en-US";
          utterance.rate = SPEED_PRESETS[speed].voiceRate;
          let done = false;
          const finish = () => {
            if (done || requestId !== speakRequestIdRef.current) return;
            done = true;
            if (fallbackTimerRef.current !== null) {
              window.clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            onFinished();
          };
          utterance.onend = finish;
          utterance.onerror = finish;
          synth.speak(utterance);
          fallbackTimerRef.current = window.setTimeout(
            finish,
            Math.max(5000, getSpeakSeconds(text, speed, 3) * 1400),
          );
        } catch {
          fallbackTimerRef.current = window.setTimeout(onFinished, 2400);
        }
      };

      if (!window.TtsApi) {
        fallbackToBrowserSpeech();
        return;
      }

      // Primary: pre-fetched Microsoft Azure Neural TTS (instant 0ms start when cached!)
      getCachedAudioUrl(currentIndex, ttsVoice, speed)
        .then((audioUrl) => {
          if (requestId !== speakRequestIdRef.current) return;
          if (!audioUrl) {
            fallbackToBrowserSpeech();
            return;
          }
          const audio = new Audio(audioUrl);
          audioRef.current = audio;

          let done = false;
          const finish = () => {
            if (done || requestId !== speakRequestIdRef.current) return;
            done = true;
            if (fallbackTimerRef.current !== null) {
              window.clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            onFinished();
          };

          audio.onended = finish;
          audio.onerror = fallbackToBrowserSpeech;
          audio.play().catch(fallbackToBrowserSpeech);

          fallbackTimerRef.current = window.setTimeout(
            finish,
            Math.max(7000, getSpeakSeconds(text, speed, 4) * 1800),
          );
        })
        .catch(fallbackToBrowserSpeech);
    },
    [muted, speed, ttsVoice, currentIndex, getCachedAudioUrl, stopSpeechAndTimers],
  );

  // Trigger AI speech whenever we enter RED light (unpaused)
  useEffect(() => {
    if (phase !== "red" || paused || !currentPair) return;
    if (sfxEnabled) playCue("red");
    speakRedLine(currentPair.red, () => enterGreenPhase(currentIndex));
    return () => stopSpeechAndTimers();
  }, [
    phase,
    paused,
    currentIndex,
    currentPair,
    sfxEnabled,
    speakRedLine,
    enterGreenPhase,
    stopSpeechAndTimers,
  ]);

  const advanceRound = useCallback(
    (outcome: RoundOutcome) => {
      stopSpeechAndTimers();
      setOutcomes((prev) => ({ ...prev, [currentIndex]: outcome }));

      if (outcome === "hit") {
        const nextCombo = combo + 1;
        const speedBonus = Math.round((timeLeftMs / (durationSec * 1000)) * 80);
        const earned = SPEED_PRESETS[speed].pointsPerHit + speedBonus + nextCombo * 15;
        setScore((s) => s + earned);
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setHits((h) => h + 1);
        triggerBurst(`+${earned} pts${nextCombo >= 2 ? ` · ${nextCombo}x` : ""}`);
        if (sfxEnabled) playCue("hit");
      } else {
        setCombo(0);
        if (sfxEnabled) playCue("miss");
      }

      if (currentIndex + 1 >= total) {
        setPhase("done");
        setWaitingManual(false);
        if (sfxEnabled) playCue("victory");
        return;
      }

      if (autoAdvance) {
        setCurrentIndex((i) => i + 1);
        setPhase("red");
      } else {
        setWaitingManual(true);
      }
    },
    [
      stopSpeechAndTimers,
      currentIndex,
      combo,
      timeLeftMs,
      durationSec,
      speed,
      triggerBurst,
      sfxEnabled,
      total,
      autoAdvance,
    ],
  );

  // Smooth 50ms countdown during GREEN light
  useEffect(() => {
    if (phase !== "green" || paused || waitingManual) return;

    const id = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        const next = prev - 50;
        if (next <= 0) {
          window.clearInterval(id);
          return 0;
        }
        return next;
      });
    }, 50);

    return () => window.clearInterval(id);
  }, [phase, paused, waitingManual]);

  // Handle timer expiry cleanly
  useEffect(() => {
    if (phase === "green" && !paused && !waitingManual && timeLeftMs <= 0) {
      advanceRound("missed");
    }
  }, [phase, paused, waitingManual, timeLeftMs, advanceRound]);

  const startGame = useCallback(() => {
    stopSpeechAndTimers();
    setCurrentIndex(0);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setHits(0);
    setOutcomes({});
    setPaused(false);
    setWaitingManual(false);
    setOptionsOpen(false);
    setPhase("red");
  }, [stopSpeechAndTimers]);

  const goNextManual = useCallback(() => {
    setWaitingManual(false);
    setCurrentIndex((i) => i + 1);
    setPhase("red");
  }, []);

  const replayVoice = useCallback(() => {
    if (phase !== "red" && phase !== "green") return;
    if (!currentPair) return;
    setPaused(false);
    setPhase("red");
  }, [phase, currentPair]);

  const handleSelectVoice = async (voice: TtsVoice) => {
    setTtsVoice(voice);
    await window.PreferencesApi?.updateTtsVoice(voice);
  };

  const testVoice = async () => {
    stopSpeechAndTimers();
    const res = await window.TtsApi?.synthesize(
      `Ready to practice ${word} in ${conversation.situation}.`,
      { voice: ttsVoice, rate: SPEED_PRESETS[speed].voiceRate },
    );
    if (!res?.ok) return;
    const audio = new Audio(`data:${res.mimeType};base64,${res.audioBase64}`);
    audioRef.current = audio;
    audio.play().catch(() => {});
  };

  // Keyboard controls (Space / P / R / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === "Escape") {
        stopSpeechAndTimers();
        onClose();
      } else if (e.key === " ") {
        e.preventDefault();
        if (phase === "idle" || phase === "done") {
          startGame();
        } else if (waitingManual) {
          goNextManual();
        } else if (phase === "green" && !paused) {
          advanceRound("hit");
        }
      } else if (e.key.toLowerCase() === "p" && (phase === "red" || phase === "green")) {
        setPaused((prev) => {
          const next = !prev;
          if (next) stopSpeechAndTimers();
          return next;
        });
      } else if (e.key.toLowerCase() === "r" && (phase === "red" || phase === "green")) {
        replayVoice();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    paused,
    waitingManual,
    startGame,
    goNextManual,
    advanceRound,
    replayVoice,
    stopSpeechAndTimers,
    onClose,
  ]);

  const timeProgress = durationSec > 0 ? timeLeftMs / (durationSec * 1000) : 0;
  const ringOffset = RING_CIRCUMFERENCE * (1 - timeProgress);
  const isUrgent = phase === "green" && !waitingManual && timeLeftMs > 0 && timeLeftMs <= 2000;

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: `${(i * 3.7) % 100}%`,
        delay: `${(i % 9) * 0.25}s`,
        duration: `${2.2 + (i % 5) * 0.35}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })),
    [],
  );

  const accuracy = total > 0 ? Math.round((hits / total) * 100) : 0;

  return (
    <div
      className={[
        "arena-overlay",
        `phase-${phase}`,
        isUrgent ? "is-urgent" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="dialog"
      aria-modal="true"
      aria-label="Red Light Green Light Speaking Arena"
    >
      <div className="arena-bg" />
      <div className="arena-grid-lines" />

      {phase === "done" && (
        <div className="confetti-layer" aria-hidden="true">
          {confettiPieces.map((piece, idx) => (
            <span
              key={idx}
              className="confetti-piece"
              style={{
                left: piece.left,
                background: piece.color,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
              }}
            />
          ))}
        </div>
      )}

      {burstText && (
        <div key={burstText.id} className="arena-burst">
          {burstText.text}
        </div>
      )}

      {/* Top HUD */}
      <header className="arena-hud">
        <div className="arena-hud-left">
          <button
            type="button"
            className="arena-exit-btn"
            onClick={() => {
              stopSpeechAndTimers();
              onClose();
            }}
          >
            <ArrowLeftIcon size={13} />
            Exit
          </button>
          <div className="arena-word-badge">
            <strong>{word}</strong>
            <span>{conversation.situation}</span>
          </div>
        </div>

        {/* Central Traffic Light Beacon */}
        <div className="arena-beacon">
          <span
            className={`beacon-orb orb-red${phase === "red" && !paused ? " is-on" : ""}`}
          />
          <span
            className={`beacon-label${
              phase === "red"
                ? " is-red"
                : phase === "green"
                ? " is-green"
                : ""
            }`}
          >
            {paused
              ? "Paused"
              : phase === "idle"
              ? "Standby"
              : phase === "red"
              ? "Red · Listen"
              : phase === "green"
              ? waitingManual
                ? "Ready"
                : "Green · Speak"
              : "Complete"}
          </span>
          <span
            className={`beacon-orb orb-green${
              phase === "green" && !paused && !waitingManual ? " is-on" : ""
            }`}
          />
        </div>

        <div className="arena-hud-right">
          {combo >= 2 && (
            <div key={combo} className="arena-stat-pill is-combo">
              <FlameIcon size={12} />
              <span>{combo}x</span>
            </div>
          )}
          <div className="arena-stat-pill" title="Score">
            <span>{score}</span>
          </div>
          <button
            type="button"
            className={`arena-icon-btn${muted ? " is-active" : ""}`}
            title={muted ? "Unmute AI voice" : "Mute AI voice"}
            onClick={() => {
              const nextMuted = !muted;
              setMuted(nextMuted);
              if (nextMuted) stopSpeechAndTimers();
            }}
          >
            {muted ? <VolumeOffIcon size={14} /> : <VolumeIcon size={14} />}
          </button>
          <button
            type="button"
            className={`arena-icon-btn${optionsOpen ? " is-active" : ""}`}
            title="Arena Options"
            onClick={() => setOptionsOpen((prev) => !prev)}
          >
            <SlidersIcon size={14} />
          </button>
        </div>
      </header>

      {/* Progress Segments */}
      {phase !== "idle" && (
        <div className="arena-progress-track">
          {conversation.sentences.map((_, idx) => {
            const outcome = outcomes[idx];
            const isCurrent = idx === currentIndex && phase !== "done";
            return (
              <span
                key={idx}
                className={[
                  "arena-seg",
                  outcome === "hit" ? "is-done" : "",
                  outcome === "missed" ? "is-missed" : "",
                  isCurrent && phase === "red" ? "is-active-red" : "",
                  isCurrent && phase === "green" ? "is-active-green" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              />
            );
          })}
        </div>
      )}

      {/* Options Drawer */}
      {optionsOpen && (
        <div className="arena-drawer">
          <div className="arena-drawer-head">
            <h3 className="arena-drawer-title">Arena options</h3>
            <button
              type="button"
              className="arena-icon-btn"
              onClick={() => setOptionsOpen(false)}
            >
              <CloseIcon size={13} />
            </button>
          </div>

          <div className="drawer-group">
            <span className="drawer-label">Speed Mode</span>
            <div className="drawer-seg">
              {(["chill", "flow", "turbo"] as SpeedMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`drawer-seg-btn${speed === mode ? " is-active" : ""}`}
                  onClick={() => setSpeed(mode)}
                >
                  {SPEED_PRESETS[mode].label}
                </button>
              ))}
            </div>
          </div>

          <div className="drawer-group">
            <span className="drawer-label">Extra think buffer</span>
            <div className="drawer-seg">
              {[0, 2, 4].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`drawer-seg-btn${extraBuffer === sec ? " is-active" : ""}`}
                  onClick={() => setExtraBuffer(sec)}
                >
                  +{sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="drawer-group">
            <span className="drawer-label">Microsoft Neural Voice</span>
            <select
              className="drawer-select"
              value={ttsVoice}
              onChange={(e) => handleSelectVoice(e.target.value as TtsVoice)}
            >
              {NEURAL_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} ({v.region})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="arena-action-secondary"
              style={{ height: 32, fontSize: 12, justifyContent: "center" }}
              onClick={testVoice}
            >
              <VolumeIcon size={12} />
              Test voice
            </button>
          </div>

          <label className="drawer-toggle-row">
            <span>Blind listening (blur AI text)</span>
            <input
              type="checkbox"
              checked={blindListening}
              onChange={(e) => setBlindListening(e.target.checked)}
            />
          </label>
          <label className="drawer-toggle-row">
            <span>Auto-advance rounds</span>
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
            />
          </label>
          <label className="drawer-toggle-row">
            <span>Sound cue chimes</span>
            <input
              type="checkbox"
              checked={sfxEnabled}
              onChange={(e) => setSfxEnabled(e.target.checked)}
            />
          </label>
        </div>
      )}

      {/* Main Stage */}
      <main className="arena-stage">
        {phase === "idle" && (
          <div className="arena-lobby">
            <span className="arena-lobby-eyebrow">
              Red Light · Green Light · {total} rounds
            </span>
            <h1 className="arena-lobby-title">
              Speak “{word}” under pressure
            </h1>
            <p className="arena-lobby-sub">
              On <strong style={{ color: "#ff857d" }}>Red Light</strong>, listen
              to the AI in your <em>{conversation.situation}</em> scene. On{" "}
              <strong style={{ color: "#5ef0ad" }}>Green Light</strong>, speak
              your reply out loud before the ring runs out to build your combo!
            </p>

            <div className="arena-speed-grid">
              {(["chill", "flow", "turbo"] as SpeedMode[]).map((mode) => {
                const cfg = SPEED_PRESETS[mode];
                return (
                  <button
                    key={mode}
                    type="button"
                    className={`speed-card${speed === mode ? " is-active" : ""}`}
                    onClick={() => setSpeed(mode)}
                  >
                    <strong>{cfg.label}</strong>
                    <span>{cfg.desc}</span>
                    <em>+{cfg.pointsPerHit} pts / round</em>
                  </button>
                );
              })}
            </div>

            <div className="arena-options-strip">
              <button
                type="button"
                className={`arena-toggle-pill${blindListening ? " is-active" : ""}`}
                onClick={() => setBlindListening((b) => !b)}
              >
                Blind Listening: {blindListening ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                className={`arena-toggle-pill${autoAdvance ? " is-active" : ""}`}
                onClick={() => setAutoAdvance((a) => !a)}
              >
                Auto-advance: {autoAdvance ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                className={`arena-toggle-pill${sfxEnabled ? " is-active" : ""}`}
                onClick={() => setSfxEnabled((s) => !s)}
              >
                Chimes: {sfxEnabled ? "ON" : "OFF"}
              </button>
            </div>

            <button
              type="button"
              className="arena-start-btn"
              onClick={startGame}
            >
              <PlayIcon size={15} />
              Enter Arena
            </button>
          </div>
        )}

        {(phase === "red" || phase === "green") && currentPair && (
          <div className="arena-play-wrap">
            <div className="arena-ghost-line">
              {prevPair ? prevPair.green : `${conversation.situation} · Round ${currentIndex + 1} of ${total}`}
            </div>

            <div
              key={`${currentIndex}-${phase}`}
              className={[
                "arena-card",
                phase === "red" ? "is-red" : "is-green",
                isUrgent ? "is-urgent" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span
                className={`arena-role-tag ${phase === "red" ? "is-red" : "is-green"}`}
              >
                {phase === "red"
                  ? `Red Light · AI speaking (${currentIndex + 1}/${total})`
                  : waitingManual
                  ? "Round complete · Take a breath"
                  : `Green Light · Your turn (${currentIndex + 1}/${total})`}
              </span>

              <p
                className={`arena-sentence${
                  phase === "red" && blindListening ? " is-blurred" : ""
                }`}
              >
                {highlightTargetWord(
                  phase === "red" ? currentPair.red : currentPair.green,
                  word,
                )}
              </p>

              {phase === "red" ? (
                <div className="arena-wave" aria-hidden="true">
                  {WAVE_BARS.map((delay, idx) => (
                    <span
                      key={idx}
                      className={`wave-bar${paused ? " is-paused" : ""}`}
                      style={{
                        animationDelay: `${delay}s`,
                      }}
                    />
                  ))}
                </div>
              ) : !waitingManual ? (
                <div className="arena-ring-wrap">
                  <svg className="arena-ring-svg" viewBox="0 0 108 108">
                    <circle className="arena-ring-track" cx="54" cy="54" r={RING_RADIUS} />
                    <circle
                      className={`arena-ring-fill${isUrgent ? " is-urgent" : ""}`}
                      cx="54"
                      cy="54"
                      r={RING_RADIUS}
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="arena-ring-time">
                    {(timeLeftMs / 1000).toFixed(1)}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="arena-controls">
              {waitingManual ? (
                <button
                  type="button"
                  className="arena-action-primary"
                  onClick={goNextManual}
                >
                  Next round
                  <ArrowRightIcon size={14} />
                </button>
              ) : phase === "red" ? (
                <>
                  <button
                    type="button"
                    className="arena-action-primary"
                    onClick={() => enterGreenPhase(currentIndex)}
                  >
                    Speak now
                    <ArrowRightIcon size={14} />
                  </button>
                  <button
                    type="button"
                    className="arena-action-secondary"
                    onClick={replayVoice}
                  >
                    <RotateCcwIcon size={13} />
                    Replay
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="arena-action-primary"
                    onClick={() => advanceRound("hit")}
                  >
                    Done speaking
                    <ArrowRightIcon size={14} />
                  </button>
                  <button
                    type="button"
                    className="arena-action-secondary"
                    onClick={() => advanceRound("missed")}
                  >
                    Skip
                  </button>
                </>
              )}

              <button
                type="button"
                className="arena-action-secondary"
                onClick={() => {
                  setPaused((prev) => {
                    const next = !prev;
                    if (next) stopSpeechAndTimers();
                    return next;
                  });
                }}
              >
                {paused ? <PlayIcon size={12} /> : <PauseIcon size={12} />}
                {paused ? "Resume" : "Pause"}
              </button>
            </div>

            <div className="arena-ghost-line">
              {nextPair ? `Up next: ${nextPair.red}` : "Final round!"}
            </div>
          </div>
        )}

        {phase === "done" && (
          <div className="arena-victory">
            <span className="arena-lobby-eyebrow">Session Complete</span>
            <h1 className="arena-lobby-title">You nailed “{word}”</h1>
            <p className="arena-lobby-sub">
              {conversation.situation} scene cleared at{" "}
              <strong>{SPEED_PRESETS[speed].label}</strong> speed.
            </p>

            <div className="victory-stats">
              <div className="victory-stat">
                <p className="victory-stat-val">{score}</p>
                <p className="victory-stat-label">Score</p>
              </div>
              <div className="victory-stat">
                <p className="victory-stat-val">{maxCombo}x</p>
                <p className="victory-stat-label">Best Combo</p>
              </div>
              <div className="victory-stat">
                <p className="victory-stat-val">{accuracy}%</p>
                <p className="victory-stat-label">On-Time</p>
              </div>
            </div>

            <div className="arena-controls" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="arena-start-btn"
                onClick={startGame}
              >
                <RotateCcwIcon size={14} />
                Play again
              </button>
              <button
                type="button"
                className="arena-action-secondary"
                onClick={() => {
                  stopSpeechAndTimers();
                  onClose();
                }}
              >
                Back to word
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="arena-footer">
        <span>
          <kbd className="arena-kbd">Space</kbd> Start / Done speaking
        </span>
        <span>
          <kbd className="arena-kbd">P</kbd> Pause
        </span>
        <span>
          <kbd className="arena-kbd">R</kbd> Replay voice
        </span>
        <span>
          <kbd className="arena-kbd">Esc</kbd> Exit
        </span>
      </footer>
    </div>
  );
};
