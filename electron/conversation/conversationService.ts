import { readDB, writeDB } from "../db/jsonDB";
import { WordService } from "../words/wordsService";
import { GeminiApiCall } from "./gemini";
import { buildPrompt } from "./prompt";

export const situations: string[] = [
  "Airport",
  "Flight",
  "Airline Check-in",
  "Airplane",
  "Railway Station",
  "Bus Station",
  "Taxi",
  "Hotel",
  "Hotel Receptionist",
  "Hotel Manager",
  "Restaurant",
  "Cafe",
  "Coffee Shop",
  "Fast Food Restaurant",
  "Restaurant Waiter",
  "Restaurant Manager",
  "Hospital",
  "Hospital Receptionist",
  "Doctor",
  "Pharmacy",
  "Shopping Mall",
  "Clothing Store",
  "Supermarket",
  "Bank",
  "Bank Manager",
  "Post Office",
  "Police Station",
  "Gym",
  "Gym Trainer",
  "Fitness Coach",
  "Office",
  "Job Interview",
  "Boss",
  "Colleague",
  "Client",
  "Customer Support",
  "Receptionist",
  "Neighbour",
  "Landlord",
  "Roommate",
  "Best Friend",
  "Girlfriend",
  "Boyfriend",
  "Parents",
  "Sibling",
  "Childhood Friend",
  "Stranger",
  "Tourist",
  "Travel Guide",
  "Wedding",
  "Birthday Party",
  "College",
  "Classroom",
  "Teacher",
  "Professor",
  "Library",
  "University",
  "Driving School",
  "Car Dealership",
  "Mechanic",
  "Barber Shop",
  "Salon",
  "Dentist",
  "Real Estate Agent",
  "Property Dealer",
  "Customer",
  "Business Partner",
  "Startup Investor",
  "Event Manager",
  "Movie Theatre",
  "Shopping Street",
  "Beach",
  "Park",
  "Adventure Camp",
  "Immigration Office",
  "Embassy",
  "Tourist Attraction",
];

export function getRandomSituations(count = 6): string[] {
  const target = Math.min(count, situations.length);
  const picked = new Set<string>();

  while (picked.size < target) {
    const rand = Math.floor(Math.random() * situations.length);
    picked.add(situations[rand]);
  }

  return Array.from(picked);
}

export async function getConversation(
  wordId: string,
  situation: string,
): Promise<Conversation | null> {
  const wordData = WordService.getWordDataById(wordId);
  if (!wordData) return null;

  const prompt = buildPrompt({
    word: wordData.word,
    meaning: wordData.meaning,
    example: wordData.example,
    difficulty: wordData.difficulty,
    situation,
  });

  try {
    const response = await GeminiApiCall(prompt);
    const cleaned = response.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
    const parsed = JSON.parse(cleaned) as { sentences: Sentence[] };

    const conversation: Conversation = {
      situation,
      conversationId: crypto.randomUUID(),
      sentences: parsed.sentences,
    };

    saveConversationData(wordId, conversation);
    return conversation;
  } catch (err) {
    console.log(err);
    return null;
  }
}

export function saveConversationData(
  wordId: string,
  data: Conversation,
): ConversationData {
  const db = readDB();
  const existing = db.conversationData.find((entry) => entry.wordId === wordId);

  if (existing) {
    existing.conversations.push(data);
    writeDB(db);
    return existing;
  }

  const newEntry: ConversationData = { wordId, conversations: [data] };
  db.conversationData.push(newEntry);
  writeDB(db);
  return newEntry;
}

export function getConversationsByWordId(wordId: string): Conversation[] {
  const db = readDB();
  const entry = db.conversationData.find((item) => item.wordId === wordId);
  return entry ? entry.conversations : [];
}
