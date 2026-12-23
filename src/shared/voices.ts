export type NeuralVoiceOption = {
  id: TtsVoice;
  label: string;
  region: string;
};

export const DEFAULT_TTS_VOICE: TtsVoice = "en-IN-NeerjaExpressiveNeural";

export const NEURAL_VOICES: NeuralVoiceOption[] = [
  {
    id: "en-IN-NeerjaExpressiveNeural",
    label: "Neerja Expressive",
    region: "India · EN",
  },
  {
    id: "en-US-GuyNeural",
    label: "Guy Neural",
    region: "US · EN",
  },
  {
    id: "en-GB-RyanNeural",
    label: "Ryan Neural",
    region: "UK · EN",
  },
];
