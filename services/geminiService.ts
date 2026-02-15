
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Flashcard, HSKLevel } from "../types";

const API_KEY = process.env.API_KEY || "";

export const generateFlashcards = async (level: HSKLevel, topic?: string): Promise<Flashcard[]> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const prompt = topic 
    ? `Generate 10 Chinese flashcards about "${topic}" for a student at ${level} level.`
    : `Generate 10 essential HSK Chinese flashcards for ${level} level.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            hanzi: { type: Type.STRING },
            pinyin: { type: Type.STRING },
            meaning: { type: Type.STRING, description: "Meaning in Vietnamese" },
            example: { type: Type.STRING },
            exampleMeaning: { type: Type.STRING, description: "Example meaning in Vietnamese" },
            level: { type: Type.STRING }
          },
          required: ["id", "hanzi", "pinyin", "meaning", "example", "exampleMeaning", "level"]
        }
      }
    }
  });

  try {
    const data = JSON.parse(response.text || "[]");
    return data;
  } catch (error) {
    console.error("Failed to parse flashcards", error);
    return [];
  }
};

export const playPronunciation = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Đọc rõ ràng: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) return;

  const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioData = decodeBase64(base64Audio);
  const audioBuffer = await decodeAudioData(audioData, outputAudioContext, 24000, 1);
  
  const source = outputAudioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(outputAudioContext.destination);
  source.start();
};

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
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
