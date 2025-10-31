import { GoogleGenAI } from "@google/genai";

// FIX: Refactored to initialize the GoogleGenAI client once at the module level for efficiency
// and to align with the guideline of assuming the API key is always present.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const runQuery = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are an expert AI assistant for public health officials. Your goal is to analyze the provided data and answer questions clearly and concisely. When asked about shortages or allocations, identify the specific states and provide data to support your conclusion. All budget figures are in Crores (Cr). Do not invent data. Base your answers strictly on the context provided.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API error:", error);
    return "I'm sorry, I encountered an error while processing your request. Please check the console for details.";
  }
};