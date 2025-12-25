
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MENTOR_SYSTEM_PROMPT, NARRATIVE_SYSTEM_PROMPT } from "../constants";

export const getMentorResponse = async (
  message: string, 
  history: {role: string, parts: {text: string}[]}[] = [],
  useThinking = false,
  useSearch = false,
  mediaPart?: { inlineData: { data: string, mimeType: string } }
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const model = useThinking ? "gemini-3-pro-preview" : "gemini-3-flash-preview";
  
  const contents: any[] = [...history];
  const currentParts: any[] = [{ text: message }];
  if (mediaPart) currentParts.push(mediaPart);
  
  contents.push({ role: 'user', parts: currentParts });

  const config: any = {
    systemInstruction: MENTOR_SYSTEM_PROMPT + "\nSEMPRE use lógica de engenharia.",
  };

  if (useThinking) {
    config.thinkingConfig = { thinkingBudget: 32768 };
  }

  if (useSearch) {
    config.tools = [{ googleSearch: {} }];
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config
    });

    return {
      text: response.text || "Sem resposta do mentor.",
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error: any) {
    throw error;
  }
};

export const generateTTS = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say with dignity and clarity: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

export const transcribeAudio = async (base64Audio: string, mimeType: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { data: base64Audio, mimeType: mimeType } },
        { text: "Transcreva este áudio com precisão técnica. Retorne apenas o texto transcrito." }
      ]
    }
  });
  return response.text;
};

export const processDesignImage = async (
  prompt: string, 
  base64Image?: string, 
  mimeType?: string
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const parts: any[] = [{ text: prompt }];
  if (base64Image && mimeType) {
    parts.push({ inlineData: { data: base64Image, mimeType: mimeType } });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts }
  });

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("Falha na síntese de imagem.");
};

export const analyzeNarrative = async (entry: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: entry,
    config: {
      systemInstruction: NARRATIVE_SYSTEM_PROMPT,
      thinkingConfig: { thinkingBudget: 32768 }
    }
  });
  return response.text || "";
};

export const generateMicroTasks = async (projectGoal: string) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: projectGoal,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              duration: { type: Type.NUMBER },
              priority: { type: Type.NUMBER }
            }
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
};

export const nexusResearch = async (query: string, lat?: number, lng?: number) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  const tools: any[] = [{ googleSearch: {} }];
  if (lat !== undefined && lng !== undefined) {
    tools.push({ googleMaps: {} });
  }

  const response = await ai.models.generateContent({
    // Fix: Using correct model name for flash lite as per guidelines
    model: lat !== undefined ? 'gemini-flash-lite-latest' : 'gemini-3-flash-preview',
    contents: query,
    config: {
      tools,
      ...(lat !== undefined && lng !== undefined ? {
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      } : {})
    },
  });

  return {
    text: response.text || "Sem resultados.",
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

// Fix: Added missing video generation service for Veo 3.1
export const generateVideoVeo = async (prompt: string, imageBytes?: string, mimeType?: string, aspectRatio: '16:9' | '9:16' = '16:9') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  return await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || undefined,
    image: imageBytes && mimeType ? { imageBytes, mimeType } : undefined,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });
};

// Fix: Added missing operation polling service for Veo 3.1
export const pollVideoOperation = async (operation: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  return await ai.operations.getVideosOperation({ operation });
};
