
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const geminiService = {
  async chat(message: string, images: string[] = [], useSearch: boolean = false): Promise<GenerateContentResponse> {
    const ai = getAI();
    const model = useSearch ? 'gemini-3-flash-preview' : 'gemini-3-pro-preview';
    
    const parts: any[] = [{ text: message }];
    
    for (const img of images) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: img.split(',')[1]
        }
      });
    }

    const config: any = {};
    if (useSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    return await ai.models.generateContent({
      model,
      contents: { parts },
      config
    });
  },

  async analyzeRelationship(text: string, images: string[] = []): Promise<any> {
    const ai = getAI();
    const parts: any[] = [
      { text: `Bạn là một chuyên gia tâm lý học và cố vấn tình cảm cao cấp. Hãy phân tích đoạn hội thoại/tin nhắn được cung cấp. 
      Đánh giá mức độ tiềm năng của mối quan hệ này dựa trên: sự tôn trọng, tốc độ phản hồi, sự cân bằng trong giao tiếp, các dấu hiệu thao túng hoặc chân thành.
      Trả về kết quả dưới định dạng JSON.` }
    ];

    if (text) parts.push({ text: `Nội dung tin nhắn: ${text}` });
    
    for (const img of images) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: img.split(',')[1]
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            compatibilityScore: { type: Type.NUMBER, description: "Điểm tương thích từ 0-100" },
            summary: { type: Type.STRING, description: "Tóm tắt ngắn gọn về mối quan hệ" },
            greenFlags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Các điểm tích cực" },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Các điểm tiêu cực hoặc cảnh báo" },
            emotionalDynamic: { type: Type.STRING, description: "Động lực cảm giác (ai đang dẫn dắt, mức độ quan tâm)" },
            advice: { type: Type.STRING, description: "Lời khuyên hành động cụ thể" }
          },
          required: ["compatibilityScore", "summary", "greenFlags", "redFlags", "emotionalDynamic", "advice"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  },

  async analyzeTikTokChat(text: string, images: string[] = []): Promise<any> {
    const ai = getAI();
    const parts: any[] = [
      { text: `Bạn là một chuyên gia phân tích văn hóa số và Gen Z. Hãy phân tích các tin nhắn TikTok này. 
      Đặc biệt chú ý đến việc chia sẻ video, các câu đùa thịnh hành (trends), tiếng lóng (slang), và mức độ tương tác qua lại. 
      Phân tích xem họ có thực sự "cùng tần số" (same vibe) hay không.
      Trả về kết quả dưới định dạng JSON.` }
    ];

    if (text) parts.push({ text: `Hội thoại TikTok: ${text}` });
    
    for (const img of images) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: img.split(',')[1]
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            engagementLevel: { type: Type.STRING, description: "Mức độ gắn kết (ví dụ: High, Chill, Low, One-sided)" },
            sharedInterests: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Các chủ đề/trend cả hai cùng quan tâm" },
            vibes: { type: Type.STRING, description: "Đánh giá chung về không khí cuộc trò chuyện" },
            slangDecoded: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  meaning: { type: Type.STRING }
                },
                required: ["term", "meaning"]
              },
              description: "Giải mã các từ lóng hoặc từ viết tắt được sử dụng"
            },
            responseStrategy: { type: Type.STRING, description: "Gợi ý cách phản hồi tiếp theo để giữ trend hoặc tăng tương tác" }
          },
          required: ["engagementLevel", "sharedInterests", "vibes", "slangDecoded", "responseStrategy"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  },

  async generateImage(prompt: string, aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1"): Promise<string | null> {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: { aspectRatio }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  }
};

export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
