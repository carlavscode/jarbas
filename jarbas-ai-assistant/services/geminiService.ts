
import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion } from "../types";

// Fix: Re-enabled the Gemini service to provide real AI suggestions and updated the function signature to accept the topic argument, fixing the error in HomeView.tsx.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates creative video ideas based on a provided topic using the Gemini API.
 * Uses JSON response mode to return structured data matching the AISuggestion interface.
 */
export const getAIVideoIdeas = async (topic: string): Promise<AISuggestion[]> => {
  if (!topic) return [];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate 3 creative and engaging video ideas for the topic: "${topic}". 
      Each idea should have a title, a brief description, and a list of 3 relevant tags.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "The title of the video idea.",
              },
              description: {
                type: Type.STRING,
                description: "A short description of the video content.",
              },
              tags: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                },
                description: "Relevant hashtags or categories.",
              },
            },
            required: ["title", "description", "tags"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as AISuggestion[];
  } catch (error) {
    console.error("Error generating AI video ideas:", error);
    return [];
  }
};
