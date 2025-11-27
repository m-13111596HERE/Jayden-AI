import { GoogleGenAI, Modality, Type } from "@google/genai";
import { decode, decodeAudioData } from "../utils/audioUtils";

const apiKey = process.env.API_KEY || '';

// Initialize client
export const getGeminiClient = () => {
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateText = async (prompt: string, model: string = 'gemini-2.5-flash') => {
  const ai = getGeminiClient();
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating text:", error);
    throw error;
  }
};

export const generateVisionAnalysis = async (
  prompt: string, 
  base64Image: string, 
  mimeType: string
) => {
  const ai = getGeminiClient();
  // Remove data URL prefix if present for clean base64
  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64
            }
          },
          { text: prompt || "Describe this image." }
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string): Promise<AudioBuffer | null> => {
  const ai = getGeminiClient();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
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
    if (!base64Audio) return null;

    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      outputAudioContext,
      24000,
      1,
    );
    
    // Clean up context since we just needed it for decoding
    await outputAudioContext.close();
    
    return audioBuffer;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};

export const findSpotifyTrack = async (query: string): Promise<string | null> => {
  const ai = getGeminiClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Find the best matching Spotify URL for: "${query}".`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            spotifyUrl: {
              type: Type.STRING,
              description: "The Spotify URL (e.g., https://open.spotify.com/track/..., https://open.spotify.com/album/..., or https://open.spotify.com/artist/...)"
            }
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) return null;
    
    const json = JSON.parse(text);
    return json.spotifyUrl || null;
  } catch (error) {
    console.error("Error finding Spotify track:", error);
    return null;
  }
};

export const findYouTubeVideo = async (query: string): Promise<string | null> => {
  const ai = getGeminiClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Find the best matching YouTube video for: "${query}". Return the YouTube URL.`,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType is not allowed with googleSearch
      }
    });
    
    // 1. Try to find URL in the text response
    const text = response.text || '';
    const urlRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/;
    const textMatch = text.match(urlRegex);
    if (textMatch && textMatch[1]) {
        return textMatch[1];
    }

    // 2. Try to find URL in grounding metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
        for (const chunk of chunks) {
            if (chunk.web?.uri) {
                const uriMatch = chunk.web.uri.match(urlRegex);
                if (uriMatch && uriMatch[1]) {
                    return uriMatch[1];
                }
            }
        }
    }

    return null;
  } catch (error) {
    console.error("Error finding YouTube video:", error);
    return null;
  }
};