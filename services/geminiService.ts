
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Correct initialization: always use process.env.API_KEY directly.
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async analyzeMultimodal(prompt: string, media?: { data: string, mimeType: string }) {
    try {
      const parts: any[] = [{ text: prompt }];
      if (media) {
        parts.push({
          inlineData: {
            mimeType: media.mimeType,
            data: media.data.split(',')[1] || media.data,
          },
        });
      }

      // Explicitly typing the response for better maintainability
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: { parts },
      });
      // Correct property access for text
      return response.text;
    } catch (error) {
      console.error("Gemini Multimodal Analysis Error:", error);
      return "Error analyzing content. Please check your connection and media format.";
    }
  }

  async getDataAnalysis(userQuery: string, pitData: any[], matchData: any[]) {
    try {
      // Create a compact representation of the data for the model
      const dataSummary = {
        pitCount: pitData.length,
        matchCount: matchData.length,
        teams: pitData.map(p => ({
          num: p.teamNumber,
          drive: p.driveType,
          weight: p.weight,
          caps: p.autoCapabilities
        })),
        matchHistory: matchData.map(m => ({
          match: m.matchNumber,
          team: m.teamNumber,
          auto: m.autoScore,
          tele: m.teleopScore,
          climb: m.climbStatus,
          def: m.defenseRating
        }))
      };

      const systemInstruction = `You are a world-class FRC Data Analyst for Team 7451. 
      You have access to the current scouting database: ${JSON.stringify(dataSummary)}.
      Answer the user's questions about rankings, top teams, trends, and strategic advice.
      Be precise. If asked for 'top teams', calculate averages from the match history provided.
      Ranking Points (RP) logic (approximate for analysis): High Auto + High Tele + Successful Deep Climb.`;

      // Complex data analysis task using the pro model as recommended
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: userQuery,
        config: {
          systemInstruction,
          temperature: 0.2, // Low temperature for more accurate data analysis
        }
      });
      // Correct property access for text
      return response.text;
    } catch (error) {
      console.error("Gemini Data Analysis Error:", error);
      return "I encountered an error while crunching the numbers. Please try again.";
    }
  }

  async analyzeRobotVideo(videoBase64: string, prompt: string) {
    return this.analyzeMultimodal(prompt, { data: videoBase64, mimeType: 'video/mp4' });
  }
}

export const gemini = new GeminiService();
