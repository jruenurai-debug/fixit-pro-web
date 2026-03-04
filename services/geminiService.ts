
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeDamage = async (base64Image: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image.split(',')[1] || base64Image,
          },
        },
        {
          text: "วิเคราะห์ภาพสิ่งของที่เสียหายนี้ โปรดระบุชื่อสิ่งของ ลักษณะความเสียหาย ระดับความรุนแรง (ต่ำ, ปานกลาง, สูง) ประเมินราคาซ่อมแซมเป็นช่วงราคา (บาท) ระบุรายการอะไหล่ที่ต้องเปลี่ยน และแนะนำว่าสามารถซ่อมเองได้หรือไม่ (DIY) ตอบกลับเป็นรูปแบบ JSON ภาษาไทยเท่านั้น",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          itemName: { type: Type.STRING },
          damageSeverity: { type: Type.STRING },
          damageDescription: { type: Type.STRING },
          estimatedCostMin: { type: Type.NUMBER },
          estimatedCostMax: { type: Type.NUMBER },
          repairSuggestions: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          partsToReplace: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          canDiy: { type: Type.BOOLEAN }
        },
        required: ["itemName", "damageSeverity", "damageDescription", "estimatedCostMin", "estimatedCostMax", "repairSuggestions", "partsToReplace", "canDiy"]
      }
    },
  });

  const jsonStr = response.text.trim();
  return JSON.parse(jsonStr) as AnalysisResult;
};
