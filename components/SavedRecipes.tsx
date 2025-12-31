import React from 'react';
import { SavedRecipe, deleteRecipe as deleteFromStorage } from '../services/storageService';
import { BookmarkX, Clock, Flame, Users, ChefHat, Trash2, Eye } from 'lucide-react';

interface SavedRecipesProps {
    recipes: SavedRecipe[];
    onViewRecipe: (recipe: SavedRecipe) => void;
    onDelete: (recipeId: string) => void;
}

const SavedRecipes: React.FC<SavedRecipesProps> = ({ recipes, onViewRecipe, onDelete }) => {
    const handleDelete = (recipeId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to remove this recipe from your saved recipes?')) {
            deleteFromStorage(recipeId);
            onDelete(recipeId);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    if (recipes.length === 0) {
        return (
            <div className="text-center py-20 px-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-stone-100 rounded-full mb-6">
                    <BookmarkX className="w-10 h-10 text-stone-300" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-stone-800 mb-3">No Saved Recipes Yet</h3>
                <p className="text-stone-500 max-w-md mx-auto">
                    When you find a recipe you love, click the bookmark icon to save it here for easy access later.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-serif font-bold text-stone-900">Your Cookbook</h2>
                    <p className="text-stone-500 text-sm mt-1">{recipes.length} saved recipe{recipes.length !== 1 ? 's' : ''}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipes.map((recipe) => {
                    const totalCost = recipe.ingredients.reduce((sum, item) => sum + item.estimatedPrice, 0);

                    return (
                        <div
                            key={recipe.id}
                            className="group bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all duration-300 overflow-hidden cursor-pointer"
                            onClick={() => onViewRecipe(recipe)}
                        >
                            {/* Card Header with gradient */}
                            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 relative">
                                <div className="absolute top-4 right-4 opacity-20">
                                    <ChefHat className="w-16 h-16 text-white" />
                                </div>
                                <h3 className="font-serif font-bold text-xl text-white leading-tight pr-12 relative z-10">
                                    {recipe.name}
                                </h3>
                                <p className="text-emerald-100 text-xs mt-2 relative z-10">
                                    Saved on {formatDate(recipe.savedAt)}
                                </p>
                            </div>

                            {/* Card Body */}
                            <div className="p-5">
                                <p className="text-sm text-stone-500 line-clamp-2 mb-4 h-10">
                                    {recipe.description}
                                </p>

                                {/* Stats */}
                                <div className="flex items-center gap-4 text-xs text-stone-400 mb-4">
                                    <span className="flex items-center">
                                        <Clock className="w-3 h-3 mr-1" /> {recipe.prepTime}
                                    </span>
                                    <span className="flex items-center">
                                        <Flame className="w-3 h-3 mr-1" /> {recipe.cookTime}
                                    </span>
                                    <span className="flex items-center">
                                        <Users className="w-3 h-3 mr-1" /> {recipe.servings}
                                    </span>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                                    <span className="font-mono text-sm font-bold text-emerald-700">
                                        LKR {totalCost.toLocaleString()}
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={(e) => handleDelete(recipe.id, e)}
                                            className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Remove from saved"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onViewRecipe(recipe);
                                            }}
                                            className="flex items-center gap-1 px-3 py-1.5 bg-stone-100 text-stone-600 hover:bg-emerald-100 hover:text-emerald-700 rounded-lg text-xs font-medium transition-colors"
                                        >
                                            <Eye className="w-3 h-3" />
                                            View
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SavedRecipes;
