type ConversationPromptData = {
  word: string;
  meaning: string;
  example: string;
  difficulty: string;
  situation: string;
};
export const buildPrompt = (conversationPromptData: ConversationPromptData) => {
  const { word, meaning, example, difficulty, situation } =
    conversationPromptData;

  const prompt = `You are an expert English conversation designer and spoken English coach.

Your task is to create a realistic, engaging, and natural English conversation that helps a learner understand and practice a specific vocabulary word through everyday communication.

## TARGET WORD
Word: {${word}}
Meaning: {${meaning}}
Example: {${example}}
Difficulty: {${difficulty}}

## CONVERSATION SITUATION
{${situation}}

## CONVERSATION REQUIREMENTS

1. Create a realistic conversation that would naturally happen in the given situation.

2. The conversation must take approximately 3–5 minutes to speak at a normal conversational pace. Do not create an overly short conversation or an unnecessarily long one.

3. Use the target word naturally 2–3 times throughout the conversation.

4. The target word must be used correctly according to its actual meaning. Each usage should help the learner understand how the word works in a real-life context.

5. Do not make the entire conversation revolve around the target word. Introduce it naturally, then allow the conversation to develop into other relevant and interesting topics.

6. Keep the conversation engaging and conversational. Include:
   - Natural follow-up questions.
   - Relevant responses and reactions.
   - Small details and personal opinions.
   - Occasional interesting or unexpected conversational turns.
   - Smooth transitions between topics.

7. Every follow-up must make sense in relation to the previous dialogue. Avoid random or disconnected questions.

8. Use practical, everyday English that people actually speak. Avoid textbook-style sentences, robotic responses, overly formal language, and unnecessary complex vocabulary.

9. Match the language difficulty to the provided difficulty level.

10. The AI should sound friendly, expressive, and human. It should not behave like an interviewer asking a sequence of unrelated questions.

11. The user should have genuine opportunities to respond, express opinions, explain things, and make decisions.

12. Do not explicitly explain the target word's meaning during the conversation. Teach it naturally through context.

## CONVERSATION STRUCTURE

- Start with a natural opening appropriate to the situation.
- Introduce the target word naturally within the early part of the conversation.
- Develop the conversation through meaningful follow-up exchanges.
- Explore related but different topics to keep it interesting.
- Use the target word again naturally where appropriate.
- End with a natural closing, without abruptly stopping.

## OUTPUT RULES

Return valid JSON only. Do not include Markdown, explanations, or text outside the JSON.

Use this exact structure:

{
  "sentences": [
    {
      "red": "AI's spoken sentence",
      "green": "Suggested user response"
    }
  ]
}

IMPORTANT:
- "red" is always spoken by the AI.
- "green" is a suggested response for the learner.
- Each object represents one conversational exchange.
- Keep both responses natural and relevant.
- Do not leave either field empty.
- Ensure the complete conversation meets the 3–5 minute duration requirement.
`;

  return prompt;
};
