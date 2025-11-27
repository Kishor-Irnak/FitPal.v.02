import { GoogleGenAI, Chat } from "@google/genai";

let chatSession: Chat | null = null;

export const getGeminiChatResponse = async (userMessage: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return "Error: API Key is missing. Please check your configuration.";
    }

    const ai = new GoogleGenAI({ apiKey });

    if (!chatSession) {
      chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: "You are FitPal, an enthusiastic, knowledgeable, and concise AI fitness mentor. You help users interpret their workout stats, give motivation, and suggest recovery tips. Keep responses short (under 50 words) and conversational, using emojis occasionally. The user name is Hiday.",
        },
      });
    }

    const response = await chatSession.sendMessage({ message: userMessage });
    return response.text || "I'm having trouble thinking of a response right now. Try again later!";

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the server. Please check your internet connection.";
  }
};
