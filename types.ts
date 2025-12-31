export interface MenuTheme {
  id: string;
  title: string;
  description: string;
  dishes: string[];
  estimatedTotalCost: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface Ingredient {
  name: string;
  amount: string;
  unit: string;
  estimatedPrice: number; // In LKR
  category: string; // e.g., Produce, Dairy, Pantry
  checked?: boolean; // UI state
}

export interface RecipeStep {
  stepNumber: number;
  instruction: string;
  timerMinutes?: number; // Optional timer duration
  timerTitle?: string; // Short title for voice notification
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  tips?: string[]; // Added for special points/tips
}

export interface TimelineEvent {
  timeOffset: string; // e.g., "2 days before", "1 hour before"
  task: string;
  details: string;
  relatedDish?: string;
  completed?: boolean; // UI state
}

export interface FeastPlan {
  themeTitle: string;
  occasion: string; // Original user input
  guestCount: number;
  recipes: Recipe[];
  timeline: TimelineEvent[];
  totalEstimatedCost: number;
  sources?: string[]; // URLs found during search
}

export interface SavedFeastPlan extends FeastPlan {
  id: string;
  savedAt: string; // ISO date
}

export enum AppState {
  BUILDING_MENU,
  GENERATING_PLAN,
  VIEWING_PLAN,
  ERROR
}