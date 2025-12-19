
import { GoogleGenAI, Type } from "@google/genai";
import { RockAnalysis, RockType } from "./types";

export class GeminiService {
  static async analyzeRock(base64Image: string): Promise<RockAnalysis> {
    // Inicializamos la IA directamente con la variable de entorno
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const cleanBase64 = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: "image/jpeg",
            },
          },
          {
            text: "Eres un experto geólogo de la UNDAC. Analiza la roca en la imagen. Clasifícala como Ígnea, Sedimentaria o Metamórfica. Devuelve JSON con: name, type, characteristics (array), composition, texture, geologicalContext. RESPONDE TODO EN ESPAÑOL.",
          },
        ],
      }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            type: { type: Type.STRING, enum: Object.values(RockType) },
            characteristics: { type: Type.ARRAY, items: { type: Type.STRING } },
            composition: { type: Type.STRING },
            texture: { type: Type.STRING },
            geologicalContext: { type: Type.STRING },
          },
          required: ["name", "type", "characteristics", "composition", "texture", "geologicalContext"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("La IA no devolvió respuesta.");
    return JSON.parse(text) as RockAnalysis;
  }
}
