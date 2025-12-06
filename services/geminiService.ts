import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const solveMathExpression = async (prompt: string): Promise<{ result: string; explanation: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Solve the following math problem or expression. 
      If it is a simple calculation, provide the result directly. 
      If it requires explanation, keep it extremely concise (max 1 sentence).
      Input: ${prompt}`,
      config: {
        systemInstruction: "You are a precise calculator engine. You output JSON only.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            result: { type: Type.STRING, description: "The numerical answer or result string" },
            explanation: { type: Type.STRING, description: "A very brief explanation if needed, otherwise empty" }
          },
          required: ["result"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Calculation Error:", error);
    return {
      result: "Error",
      explanation: "Could not process with AI."
    };
  }
};