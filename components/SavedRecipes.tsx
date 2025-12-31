import React, { useState } from 'react';
import { SavedFeastPlan } from '../types';
import { SavedRecipe, deleteRecipe as deleteFromStorage, deleteArchivedFeast as deleteFeastFromStorage } from '../services/storageService';
import { BookmarkX, Clock, Flame, Users, ChefHat, Trash2, Eye, Calendar, Receipt, UtensilsCrossed, ArrowRight } from 'lucide-react';

interface SavedRecipesProps {
    recipes: SavedRecipe[];
    feasts: SavedFeastPlan[];
    onViewRecipe: (recipe: SavedRecipe) => void;
    onLoadFeast: (feast: SavedFeastPlan) => void;
    onDelete: (id: string, type: 'recipe' | 'feast') => void;
}

const SavedRecipes: React.FC<SavedRecipesProps> = ({ recipes, feasts, onViewRecipe, onLoadFeast, onDelete }) => {
    const [activeTab, setActiveTab] = useState<'recipes' | 'feasts'>('feasts');

    const handleDeleteRecipe = (recipeId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to remove this recipe?')) {
            deleteFromStorage(recipeId);
            onDelete(recipeId, 'recipe');
        }
    };

    const handleDeleteFeast = (feastId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this feast plan?')) {
            deleteFeastFromStorage(feastId);
            onDelete(feastId, 'feast');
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

    const renderEmptyState = (type: 'recipes' | 'feasts') => (
        <div className="text-center py-20 px-4">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-stone-100 rounded-full mb-6">
                <BookmarkX className="w-10 h-10 text-stone-300" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-stone-800 mb-3">No Saved {type === 'recipes' ? 'Recipes' : 'Feasts'}</h3>
            <p className="text-stone-500 max-w-md mx-auto">
                {type === 'recipes'
                    ? "When you find a recipe you love, click the bookmark icon to save it here."
                    : "Save your full event plans to access them anytime for future celebrations."}
            </p>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-serif font-bold text-stone-900">Your Cookbook</h2>
                    <p className="text-stone-500 text-sm mt-1">
                        Access your favorite recipes and past events.
                    </p>
                </div>

                <div className="flex bg-stone-100 p-1 rounded-xl self-start md:self-auto">
                    <button
                        onClick={() => setActiveTab('feasts')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'feasts'
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-stone-500 hover:text-stone-700'
                            }`}
                    >
                        Feast Plans ({feasts.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('recipes')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'recipes'
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-stone-500 hover:text-stone-700'
                            }`}
                    >
                        Recipes ({recipes.length})
                    </button>
                </div>
            </div>

            {activeTab === 'recipes' && (
                recipes.length === 0 ? renderEmptyState('recipes') : (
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
                                                    onClick={(e) => handleDeleteRecipe(recipe.id, e)}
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
                )
            )}

            {activeTab === 'feasts' && (
                feasts.length === 0 ? renderEmptyState('feasts') : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {feasts.map((feast) => (
                            <div key={feast.id} className="group bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all duration-300 overflow-hidden flex flex-col">
                                <div className="p-6 pb-4 border-b border-stone-100 bg-stone-50/50">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                            {feast.guestCount} Guests
                                        </span>
                                        <span className="text-xs text-stone-400 flex items-center">
                                            <Calendar className="w-3 h-3 mr-1" />
                                            {formatDate(feast.savedAt)}
                                        </span>
                                    </div>
                                    <h3 className="font-serif font-bold text-xl text-stone-900 group-hover:text-emerald-700 transition-colors">
                                        {feast.themeTitle}
                                    </h3>
                                    {feast.occasion && feast.occasion !== feast.themeTitle && (
                                        <p className="text-sm text-stone-500 italic mt-1">"{feast.occasion}"</p>
                                    )}
                                </div>
                                <div className="p-6 flex-grow">
                                    <div className="mb-4">
                                        <div className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Menu Highlights</div>
                                        <div className="flex flex-wrap gap-2">
                                            {feast.recipes.slice(0, 3).map((r, i) => (
                                                <span key={i} className="inline-block px-2 py-1 bg-white border border-stone-200 rounded text-xs text-stone-600">
                                                    {r.name}
                                                </span>
                                            ))}
                                            {feast.recipes.length > 3 && (
                                                <span className="inline-block px-2 py-1 bg-stone-100 rounded text-xs text-stone-500">
                                                    +{feast.recipes.length - 3} more
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center text-sm text-stone-600">
                                        <Receipt className="w-4 h-4 mr-2 text-stone-400" />
                                        Est. Total: <span className="font-mono font-bold ml-1">LKR {feast.totalEstimatedCost.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="p-4 pt-0 mt-auto flex justify-between items-center gap-4">
                                    <button
                                        onClick={(e) => handleDeleteFeast(feast.id, e)}
                                        className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete plan"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => onLoadFeast(feast)}
                                        className="flex-grow py-2.5 bg-stone-900 text-white rounded-xl font-medium hover:bg-emerald-600 transition-colors flex items-center justify-center shadow-lg shadow-stone-200"
                                    >
                                        Load Plan <ArrowRight className="w-4 h-4 ml-2" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    );
};

export default SavedRecipes;
