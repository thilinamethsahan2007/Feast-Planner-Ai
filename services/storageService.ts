import { Recipe, FeastPlan, AppState, SavedFeastPlan } from '../types';

const RECIPE_STORAGE_KEY = 'feastplanner_saved_recipes';
const DRAFT_STORAGE_KEY = 'feastplanner_draft_state';
const ARCHIVE_STORAGE_KEY = 'feastplanner_archived_feasts';

export interface SavedRecipe extends Recipe {
  savedAt: string; // ISO date string
}

export const getSavedRecipes = (): SavedRecipe[] => {
  try {
    const data = localStorage.getItem(RECIPE_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading saved recipes:', error);
    return [];
  }
};

export const saveRecipe = (recipe: Recipe): boolean => {
  try {
    const recipes = getSavedRecipes();
    // Check if already saved (by id)
    const existingIndex = recipes.findIndex(r => r.id === recipe.id);

    const savedRecipe: SavedRecipe = {
      ...recipe,
      savedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      // Update existing
      recipes[existingIndex] = savedRecipe;
    } else {
      // Add new
      recipes.unshift(savedRecipe);
    }

    localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(recipes));
    return true;
  } catch (error) {
    console.error('Error saving recipe:', error);
    return false;
  }
};

export const deleteRecipe = (recipeId: string): boolean => {
  try {
    const recipes = getSavedRecipes();
    const filtered = recipes.filter(r => r.id !== recipeId);
    localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting recipe:', error);
    return false;
  }
};

export const isRecipeSaved = (recipeId: string): boolean => {
  const recipes = getSavedRecipes();
  return recipes.some(r => r.id === recipeId);
};

// --- Draft System ---

export interface DraftState {
  appState: AppState;
  feastName: string;
  guestCount: number;
  menuItems: string[];
  plan: FeastPlan | null;
  checkedItems: string[];
}

export const saveDraft = (state: DraftState): void => {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save draft", e);
  }
};

export const getDraft = (): DraftState | null => {
  try {
    const data = localStorage.getItem(DRAFT_STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};

export const clearDraft = (): void => {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
};

// --- Archive System ---

export const archiveFeast = (plan: FeastPlan): void => {
  try {
    const archives = getArchivedFeasts();
    const newArchive: SavedFeastPlan = {
      ...plan,
      id: crypto.randomUUID(),
      savedAt: new Date().toISOString()
    };
    archives.unshift(newArchive);
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archives));
  } catch (e) {
    console.error("Failed to archive feast", e);
  }
};

export const getArchivedFeasts = (): SavedFeastPlan[] => {
  try {
    const data = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const deleteArchivedFeast = (id: string): void => {
  try {
    const archives = getArchivedFeasts();
    const filtered = archives.filter(f => f.id !== id);
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error("Failed to delete feast", e);
  }
};
