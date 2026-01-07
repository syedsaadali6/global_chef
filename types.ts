
export enum MealType {
  BREAKFAST = 'Breakfast',
  LUNCH = 'Lunch',
  DINNER = 'Dinner',
  SURPRISE = 'Chef\'s Surprise'
}

export enum SelectionMode {
  GLOBAL = 'Global',
  COUNTRY = 'Country'
}

export interface Recipe {
  id: string;
  name: string;
  origin: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  mealType: MealType;
  description: string;
}

export interface MealPlan {
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
