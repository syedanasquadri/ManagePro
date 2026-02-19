
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

/**
 * Utility service for AI features
 */
export class GeminiService {
  // Guidelines: Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
  private static getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  // Function declarations for the model to use
  static readonly TOOLS: FunctionDeclaration[] = [
    {
      name: 'createTask',
      description: 'Create a new task in the to-do list.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'The title of the task.' },
          description: { type: Type.STRING, description: 'Optional details about the task.' },
          dueDate: { type: Type.STRING, description: 'The due date in YYYY-MM-DD format.' },
          priority: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH'], description: 'Priority level.' },
          category: { type: Type.STRING, description: 'Category or folder name (e.g., Work, Personal).' }
        },
        required: ['title']
      }
    },
    {
      name: 'createEvent',
      description: 'Schedule a new event on the calendar.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'The name of the event.' },
          date: { type: Type.STRING, description: 'Date in YYYY-MM-DD format.' },
          time: { type: Type.STRING, description: 'Time in HH:MM format.' },
          location: { type: Type.STRING, description: 'Location or meeting link.' },
          description: { type: Type.STRING, description: 'Notes about the event.' }
        },
        required: ['title', 'date', 'time']
      }
    },
    {
      name: 'createNote',
      description: 'Create a new personal note or thought.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'The title of the note.' },
          content: { type: Type.STRING, description: 'The body text of the note.' }
        },
        required: ['title', 'content']
      }
    }
  ];

  static async suggestDailyFocus(tasks: any[]) {
    const ai = this.getClient();
    const prompt = `Based on these tasks: ${JSON.stringify(tasks)}, what should be my primary focus today to maximize productivity? Provide a one-sentence motivation.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });
      // Corrected: response.text is a property, not a function.
      return response.text;
    } catch (error) {
      console.error("Gemini suggestion failed:", error);
      return "Focus on your highest priority work tasks first.";
    }
  }

  static async summarizeNote(content: string) {
    const ai = this.getClient();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Summarize this note in 10 words or less: ${content}`,
      });
      // Corrected: response.text is a property, not a function.
      return response.text;
    } catch {
      return content.substring(0, 50) + "...";
    }
  }

  static async chatWithAssistant(message: string) {
    const ai = this.getClient();
    try {
      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: `You are TaskFlow AI, a helpful productivity assistant. 
          You can create tasks, events, and notes. 
          Today is ${new Date().toISOString().split('T')[0]}.
          When users ask to add things, use the provided tools.
          Be concise and friendly.`,
          tools: [{ functionDeclarations: this.TOOLS }]
        }
      });

      const response = await chat.sendMessage({ message });
      // Corrected: result.text and result.functionCalls are accessed correctly.
      return response;
    } catch (error) {
      console.error("Assistant chat error:", error);
      throw error;
    }
  }
}
