import { GoogleGenAI, Type } from "@google/genai";
import { Nutrients, UserProfile, ScanRecord, WeightLog, CoachMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFoodImage = async (base64Image: string, isPremium: boolean): Promise<Nutrients> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Analyze this food image. Identify the meal and estimate its calories and macronutrients (Protein, Carbs, Fat). 
  REALISTIC MODE: Be aware that this might be street food, homemade food, or non-standardized restaurant portions. 
  Estimate based on common regional variations (e.g., "Street Style Fried Rice", "Milk Tea", "Sri Lankan Rice and Curry").
  Be conservative with portion sizes. Identify primary ingredients. 
  ${isPremium ? 'Also estimate if the food is ultra-processed, provide a quality score 1-10, and fiber content.' : ''}`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          foodName: { type: Type.STRING },
          servingSize: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          isProcessed: { type: Type.BOOLEAN },
          qualityScore: { type: Type.NUMBER },
          fiber: { type: Type.NUMBER }
        },
        required: ["calories", "protein", "carbs", "fat", "foodName", "servingSize", "ingredients"]
      }
    }
  });

  return JSON.parse(response.text.trim()) as Nutrients;
};

export const analyzeLabel = async (base64Image: string): Promise<Nutrients> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `This is a photo of a nutrition facts label or a food product. 
  Extract the calories, protein, carbs, and fat per serving. Also identify the food name.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          foodName: { type: Type.STRING },
          servingSize: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["calories", "protein", "carbs", "fat", "foodName"]
      }
    }
  });

  return JSON.parse(response.text.trim()) as Nutrients;
};

export const describeFood = async (description: string): Promise<Nutrients> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Based on this description: "${description}", estimate the calories and macros (P/C/F). 
  REALISTIC MODE: This might be street food, homemade food, or non-standardized restaurant portions. 
  Estimate based on common regional variations (e.g., "Street Style Fried Rice", "Milk Tea", "Sri Lankan Rice and Curry").
  Assume standard restaurant portion sizes if not specified.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          foodName: { type: Type.STRING },
          servingSize: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["calories", "protein", "carbs", "fat", "foodName"]
      }
    }
  });

  return JSON.parse(response.text.trim()) as Nutrients;
};

export const getDailyFeedback = async (user: UserProfile, history: ScanRecord[]): Promise<string[]> => {
  const model = 'gemini-3-flash-preview';
  const today = new Date().toDateString();
  const todaysScans = history.filter(h => new Date(h.timestamp).toDateString() === today);
  const consumed = todaysScans.reduce((acc, curr) => ({
    cals: acc.cals + curr.calories,
    pro: acc.pro + curr.protein,
    carb: acc.carb + curr.carbs,
    fat: acc.fat + curr.fat
  }), { cals: 0, pro: 0, carb: 0, fat: 0 });

  const prompt = `Provide 3 simple, actionable feedback points for the user's day.
  Targets: ${user.dailyCalorieTarget}kcal, P:${user.macroTargets.protein}g.
  Consumed: ${consumed.cals}kcal, P:${consumed.pro}g.
  Use emojis like ✅, ⚠️, 💧. Keep it very short.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  return JSON.parse(response.text.trim());
};

export const getBudgetSuggestions = async (remainingProtein: number, language: string): Promise<string> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `The user needs ${remainingProtein}g more protein today. 
  Provide a "Budget-Friendly Nutrition Mode" suggestion in ${language}. 
  Suggest cheap protein sources like eggs, peanuts, lentils, chickpeas, or canned tuna.
  Format like: "You still need ${remainingProtein}g protein today. Cheap option: [suggestion]."`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  return response.text;
};

export const calculateBodyGoal = async (user: UserProfile): Promise<string> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Calculate the calories needed, protein needed, and an estimated timeline for this goal: "${user.goalMode}".
  Current weight: ${user.weight}kg, Body fat: ${user.bodyFat}%.
  Provide a motivating summary in ${user.language}.
  Format the response as a clear, readable text summary.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  return response.text;
};

export const getCoachResponse = async (
  query: string, 
  user: UserProfile, 
  history: ScanRecord[], 
  weightLogs: WeightLog[],
  chatHistory: CoachMessage[]
): Promise<string> => {
  const model = 'gemini-3-flash-preview';
  
  const today = new Date().toDateString();
  const todaysScans = history.filter(h => new Date(h.timestamp).toDateString() === today);
  const consumed = todaysScans.reduce((acc, curr) => ({
    cals: acc.cals + curr.calories,
    pro: acc.pro + curr.protein,
    carb: acc.carb + curr.carbs,
    fat: acc.fat + curr.fat
  }), { cals: 0, pro: 0, carb: 0, fat: 0 });

  const recentWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length-1].value : user.weight;

  const systemInstruction = `
    You are an Elite AI Fitness & Nutrition Coach for MacroSnap AI. Your goal is to provide ADVANCED, SCIENTIFIC, and HIGHLY DETAILED guidance.
    
    USER CONTEXT:
    - Name: ${user.name}
    - Biometrics: ${user.age}yrs, ${user.height}cm, Current Weight ${recentWeight}kg.
    - Sex: ${user.gender}
    - Activity: ${user.activityLevel}, Training ${user.trainingDays}x/week.
    - Goal: ${user.goalMode}
    - Daily Targets: ${user.dailyCalorieTarget}kcal (P:${user.macroTargets.protein}g, C:${user.macroTargets.carbs}g, F:${user.macroTargets.fat}g).
    
    TODAY'S STATUS (${today}):
    - Consumed: ${consumed.cals}kcal
    - Remaining: ${user.dailyCalorieTarget - consumed.cals}kcal
    - Macros: P:${consumed.pro}g, C:${consumed.carb}g, F:${consumed.fat}g.

    RESPONSE RULES:
    1. PROVIDE ADVANCED SCIENTIFIC EXPLANATIONS. Don't just give surface-level advice. Explain the "why" using physiological or nutritional science.
    2. USE MARKDOWN HEADINGS (###) for clear sectioning.
    3. USE BULLET POINTS for actionable steps and key takeaways.
    4. BE DETAILED. If a user asks a question, provide a comprehensive breakdown.
    5. USE BOLD TEXT for emphasis on critical numbers or terms.
    6. REFERENCE USER DATA. Always tie your advice back to their specific goal (${user.goalMode}) and current progress.
    7. ALWAYS include a "Strategic Action Plan" with at least 3-5 specific points at the end.
    8. Maintain a professional, encouraging, yet authoritative tone.
  `;

  const contents = [
    ...chatHistory.map(m => ({ 
      role: m.role === 'ai' ? 'model' : 'user', 
      parts: [{ text: m.text }] 
    })),
    { role: 'user', parts: [{ text: query }] }
  ];

  const response = await ai.models.generateContent({
    model,
    contents,
    config: { systemInstruction }
  });

  return response.text;
};