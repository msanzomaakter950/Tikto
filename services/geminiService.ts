
import { GoogleGenAI, Type } from "@google/genai";
import { Video, SubtitleSegment } from "../types.ts";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to delay execution
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getAIInsight = async (video: Video, userMessage: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert social media analyst for the app Yola-talk. 
      The user is watching a video with the caption: "${video.caption}" and tags: ${video.tags.join(', ')}. 
      The video is posted by @${video.author.username}.
      
      User asks: "${userMessage}"
      
      Respond in a helpful, conversational TikTok-style manner. Keep it concise.`,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Oops! I'm having trouble connecting to my AI brain right now. Try again?";
  }
};

export const getVideoSummary = async (video: Video) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are Yola, an AI content strategist for a video platform. Provide a structured, punchy summary of this video's metadata and caption.
      
      Context:
      Author: @${video.author.username}
      Caption: "${video.caption}"
      Tags: ${video.tags.join(', ')}
      Stats: ${video.likes} likes, ${video.comments} comments.
      
      Format the response using Markdown:
      **Video Digest**
      *   **The Vibe**: (1-2 sentences summarizing the mood/theme)
      *   **Key Highlights**: (3 short bullet points summarizing potential moments or content based on the tags/caption)
      *   **Why it's Popping**: (A quick note on its social impact/relevance)`,
      config: {
        temperature: 0.4,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Summary Error:", error);
    return null;
  }
};

export const generateSmartCaption = async (description: string) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create a catchy TikTok caption and 3 trending hashtags for a video about: "${description}". Keep it short and engaging.`,
      });
      return response.text;
    } catch (error) {
      return "Video vibes only! ✨ #trending";
    }
};

export const suggestHashtags = async (caption: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this video caption: "${caption}". Generate 5 highly relevant and trending hashtags that would help this video go viral. Return ONLY the hashtags separated by spaces.`,
    });
    return response.text;
  } catch (error) {
    console.error("Hashtag Error:", error);
    return "#fyp #viral #yolatalk";
  }
};

export const transcribeVideo = async (videoBase64: string, mimeType: string): Promise<SubtitleSegment[] | null> => {
  try {
    // Add a small initial delay to prevent race conditions or spamming
    await sleep(500);

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          inlineData: {
            data: videoBase64,
            mimeType: mimeType,
          },
        },
        {
          text: "Transcribe the speech in this video with precise start and end timestamps (in seconds) for each phrase. Provide the output ONLY as a JSON array of objects with keys 'start', 'end', and 'text'. Example: [{\"start\": 0.5, \"end\": 2.1, \"text\": \"Hello world\"}]",
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              start: { type: Type.NUMBER },
              end: { type: Type.NUMBER },
              text: { type: Type.STRING },
            },
            required: ["start", "end", "text"],
          },
        },
      },
    });
    
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error: any) {
    console.error("Transcription Error:", error);
    // Specifically handle quota errors
    if (error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('API_LIMIT_REACHED');
    }
    return null;
  }
};
