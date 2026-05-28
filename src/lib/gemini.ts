/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { Student } from "../types";

export const extractStudentsFromDocument = async (data: string | object, type: 'text' | 'image' | 'pdf' | 'json'): Promise<Partial<Student>[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  let content: any[] = [];

  if (type === 'image' || type === 'pdf') {
    const base64Str = data as string;
    const mimeType = type === 'image' ? (base64Str.match(/^data:(image\/[a-zA-Z+]+);base64,/)?.[1] || "image/png") : "application/pdf";
    const base64Data = base64Str.split(",")[1] || base64Str;
    
    content = [
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
    ];
  } else if (type === 'text') {
    content = [{ text: data as string }];
  } else if (type === 'json') {
    content = [{ text: JSON.stringify(data) }];
  }

  const prompt = "Hãy đóng vai một trợ lý quản lý giáo dục. Dựa trên dữ liệu đầu vào (ảnh, PDF, văn bản hoặc JSON), hãy trích xuất hoặc chuẩn hóa danh sách học sinh. Trả về một mảng JSON các đối tượng học sinh với các trường sau: name (Họ tên), gender ('Nam' hoặc 'Nữ'), birthDate (Ngày sinh dạng YYYY-MM-DD), weight (Cân nặng kg), height (Chiều cao cm), handgrip (Lực bóp tay thuận Kg), sitUps (Nằm ngửa gập bụng lần/30s), longJump (Bật xa tại chỗ cm), sprint30m (Chạy 30m XPC giây), shuttleRun (Chạy con thoi 4x10m giây), enduranceRun (Chạy tùy sức 5 phút m). Nếu dữ liệu thiếu, hãy để null. Cố gắng đoán giới tính và ngày sinh nếu dữ liệu không rõ ràng nhưng có thể suy luận.";

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      ...content,
      { text: prompt },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            stt: { type: Type.NUMBER },
            idNumber: { type: Type.STRING },
            name: { type: Type.STRING },
            gender: { type: Type.STRING },
            birthDate: { type: Type.STRING },
            weight: { type: Type.NUMBER },
            height: { type: Type.NUMBER },
            handgrip: { type: Type.NUMBER },
            sitUps: { type: Type.NUMBER },
            longJump: { type: Type.NUMBER },
            sprint30m: { type: Type.NUMBER },
            shuttleRun: { type: Type.NUMBER },
            enduranceRun: { type: Type.NUMBER },
          },
        },
      },
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return [];
  }
};
