import { GoogleGenAI, Type } from "@google/genai";
import { SubTask } from "../types";
import { v4 as uuidv4 } from 'uuid';

// Initialize Gemini Client
// Note: In a real production app, this key should be proxied securely.
// For this generated app, we assume process.env.API_KEY is injected.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSubTasks = async (taskTitle: string): Promise<SubTask[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Break down the task "${taskTitle}" into 3 to 5 actionable, concise subtasks.`,
      config: {
        systemInstruction: "You are a productivity expert. Output only JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "A concise subtask title"
              }
            },
            required: ["title"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];

    const rawData = JSON.parse(text);
    
    // Map to our internal type
    return rawData.map((item: { title: string }) => ({
      id: uuidv4(),
      title: item.title,
      completed: false
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    return []; // Fail gracefully
  }
};

export const getMotivation = async (completedCount: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Give me a short, punchy, one-sentence motivational quote. The user just completed ${completedCount} pomodoro sessions today.`,
    });
    return response.text || "Keep pushing forward!";
  } catch (e) {
    return "Great job! Keep it up.";
  }
};