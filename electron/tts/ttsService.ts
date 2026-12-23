import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { readDB } from "../db/jsonDB";

type SynthesizeOptions = {
  voice?: TtsVoice;
  rate?: number;
};

type SynthesizeResult =
  | { ok: true; audioBase64: string; mimeType: string; voice: TtsVoice }
  | { ok: false; reason: string };

const ALLOWED_VOICES: TtsVoice[] = [
  "en-IN-NeerjaExpressiveNeural",
  "en-US-GuyNeural",
  "en-GB-RyanNeural",
];

function toSsmlRate(rate?: number): string {
  if (!rate || rate === 1) return "+0%";
  const pct = Math.round((rate - 1) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

export async function synthesizeSpeech(
  text: string,
  options: SynthesizeOptions = {},
): Promise<SynthesizeResult> {
  const cleaned = text.trim();
  if (!cleaned) {
    return { ok: false, reason: "Text is empty." };
  }

  const db = readDB();
  const preferred = db.preferences.ttsVoice;
  const chosenVoice: TtsVoice =
    options.voice && ALLOWED_VOICES.includes(options.voice)
      ? options.voice
      : ALLOWED_VOICES.includes(preferred)
      ? preferred
      : "en-IN-NeerjaExpressiveNeural";

  const tts = new MsEdgeTTS({ connectionTimeoutMs: 10000 });
  try {
    await tts.setMetadata(
      chosenVoice,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
    );

    const { audioStream } = tts.toStream(cleaned, {
      rate: toSsmlRate(options.rate ?? 1.08),
      pitch: "+2%",
    });

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.from(chunk));
      });
      audioStream.on("end", () => resolve());
      audioStream.on("error", (err) => reject(err));
    });

    const audio = Buffer.concat(chunks);
    if (audio.length === 0) {
      return { ok: false, reason: "Empty audio returned by Neural TTS." };
    }

    return {
      ok: true,
      audioBase64: audio.toString("base64"),
      mimeType: "audio/mpeg",
      voice: chosenVoice,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`TTS error (${chosenVoice}):`, message);
    return { ok: false, reason: message };
  } finally {
    tts.close();
  }
}
