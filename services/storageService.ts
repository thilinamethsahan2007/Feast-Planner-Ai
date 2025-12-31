import { Recipe } from '../types';

const STORAGE_KEY = 'feastplanner_saved_recipes';

export interface SavedRecipe extends Recipe {
  savedAt: string; // ISO date string
}

export const getSavedRecipes = (): SavedRecipe[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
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
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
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
