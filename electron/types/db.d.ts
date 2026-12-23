interface Word {
  id: string;
  word: string;
  meaning: string;
  example: string;
  category: string[];
  difficulty: "easy" | "medium" | "hard";
}

interface DailyWordEntry {
  date: string;
  wordIDS: string[]; // will store wordId
}
interface Sentence {
  red: string;
  green: string;
}

interface Conversation {
  situation: string;
  conversationId: string;
  sentences: Sentence[];
}

interface ConversationData {
  wordId: string;
  conversations: Conversation[];
}

type TtsVoice =
  | "en-IN-NeerjaExpressiveNeural"
  | "en-US-GuyNeural"
  | "en-GB-RyanNeural";

interface Preferences {
  appearance: "paper" | "ink";
  dailyRandomPoolSize: 8 | 12 | 16;
  geminiApiKey: string | null;
  ttsVoice: TtsVoice;
}

interface MainDb {
  words: Word[];
  conversationData: ConversationData[];
  dailyWordEntry: DailyWordEntry[];
  preferences: Preferences;
}

// const defaultDB = {
//   words: [] as Word[],
//   conversations: [],
//   dailyWordCollection: [] as DailyWordEntry[],
// };
