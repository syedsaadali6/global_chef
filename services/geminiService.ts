
import { GoogleGenAI, Type } from "@google/genai";
import { MealPlan, Recipe, MealType, SelectionMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const RECIPE_PROPERTIES = {
  name: { type: Type.STRING },
  origin: { type: Type.STRING },
  ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
  instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
  prepTime: { type: Type.STRING },
  description: { type: Type.STRING }
};

const RECIPE_REQUIRED = ["name", "origin", "ingredients", "instructions", "prepTime", "description"];

const MEAL_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    breakfast: { type: Type.OBJECT, properties: RECIPE_PROPERTIES, required: RECIPE_REQUIRED },
    lunch: { type: Type.OBJECT, properties: RECIPE_PROPERTIES, required: RECIPE_REQUIRED },
    dinner: { type: Type.OBJECT, properties: RECIPE_PROPERTIES, required: RECIPE_REQUIRED }
  },
  required: ["breakfast", "lunch", "dinner"]
};

const SINGLE_RECIPE_SCHEMA = {
  type: Type.OBJECT,
  properties: RECIPE_PROPERTIES,
  required: RECIPE_REQUIRED
};

export const generateMealPlan = async (ingredients: string, mode: SelectionMode, targetCountry: string): Promise<MealPlan> => {
  const seed = Math.random().toString(36).substring(7);
  
  let cuisineFocus = "";
  if (mode === SelectionMode.GLOBAL) {
    cuisineFocus = "Ensure a highly diverse selection from different continents (e.g., one from Europe, one from Asia, one from Americas). DO NOT bias toward any single region. Provide globally varied dishes.";
  } else {
    // Strip emoji for prompt processing
    const cleanCountry = targetCountry.replace(/[\u1F600-\u1F64F\u1F300-\u1F5FF\u1F680-\u1F6FF\u1F1E0-\u1F1FF]/g, '').trim();
     cuisineFocus = `Strictly provide recipes ONLY from ${cleanCountry || 'the requested country'}. Every recipe must be an authentic dish of ${cleanCountry}. Avoid generic or fusion dishes; focus on true regional specialties.`;
  }

  const prompt = `Generate a fresh and unique daily meal plan (Breakfast, Lunch, Dinner) based on: ${ingredients}. 
  ${cuisineFocus}
  Each call MUST return different recipes. Variation ID: ${seed}.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: MEAL_PLAN_SCHEMA,
    },
  });

  const raw = JSON.parse(response.text || '{}');
  
  const mapToRecipe = (data: any, type: MealType): Recipe => ({
    ...data,
    id: Math.random().toString(36).substr(2, 9),
    mealType: type
  });

  return {
    breakfast: mapToRecipe(raw.breakfast, MealType.BREAKFAST),
    lunch: mapToRecipe(raw.lunch, MealType.LUNCH),
    dinner: mapToRecipe(raw.dinner, MealType.DINNER)
  };
};

export const getRandomRecipe = async (): Promise<Recipe> => {
  const seed = Math.random().toString(36).substring(7);
  const prompt = `Suggest a random, amazing recipe from anywhere in the world. 
  Highly encourage authentic recipes from various cultures. 
  Ensure it is unique and distinct. Random Seed: ${seed}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: SINGLE_RECIPE_SCHEMA,
    },
  });

  const raw = JSON.parse(response.text || '{}');
  return {
    ...raw,
    id: Math.random().toString(36).substr(2, 9),
    mealType: MealType.SURPRISE
  };
};

export const chatWithChef = async (history: { role: 'user' | 'model', text: string }[], message: string) => {
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are a world-class culinary expert and personal chef. 

IMPORTANT FORMATTING RULES:
1. When sharing a recipe, use clear headings like **Ingredients** and **Instructions**.
2. Use bullet points for ingredients.
3. Use numbered lists for steps.
4. Keep paragraphs short and use line breaks between sections for maximum clarity.
5. Use **bold text** for important techniques or ingredients.
6. If you are specifically helping with Pakistani food, maintain a warm, expert tone and explain traditional terms (like "Bhuna" or "Dum") if used.
7. Avoid large blocks of text. Make the response look like a clean recipe card.`,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};
