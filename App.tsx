import React, { useState, useEffect } from 'react';
import { getSavedRecipes, SavedRecipe, saveDraft, getDraft, clearDraft, archiveFeast, getArchivedFeasts, DraftState } from './services/storageService';
import { AppState, FeastPlan, Recipe, SavedFeastPlan } from './types';
import { generateFeastPlan, suggestMenu } from './services/geminiService';
import RecipeCard from './components/RecipeCard';
import ShoppingList from './components/ShoppingList';
import Timeline from './components/Timeline';
import SavedRecipes from './components/SavedRecipes';
import {
  Sparkles,
  ChefHat,
  Calendar,
  ShoppingBag,
  BookOpen,
  Loader2,
  ArrowRight,
  UtensilsCrossed,
  Plus,
  Trash2,
  Users,
  Receipt,
  Wand2,
  Menu,
  Clock,
  Flame,
  BookmarkCheck
} from 'lucide-react';

function App() {
  // --- State ---
  const [appState, setAppState] = useState<AppState>(AppState.BUILDING_MENU);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Menu Builder State
  const [feastName, setFeastName] = useState('My Special Feast');
  const [guestCount, setGuestCount] = useState(4);
  const [menuItems, setMenuItems] = useState<string[]>([]);
  const [newItemInput, setNewItemInput] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);

  // Data
  const [plan, setPlan] = useState<FeastPlan | null>(null);

  // View State for Dashboard
  const [activeTab, setActiveTab] = useState<'overview' | 'recipes' | 'shopping' | 'timeline'>('overview');

  // Saved Recipes & Feasts State
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [savedFeasts, setSavedFeasts] = useState<SavedFeastPlan[]>([]);
  const [showSavedRecipes, setShowSavedRecipes] = useState(false);
  const [viewingSavedRecipe, setViewingSavedRecipe] = useState<SavedRecipe | null>(null);

  // Shopping List State
  const [savedCheckedItems, setSavedCheckedItems] = useState<Set<string>>(new Set());

  // Load saved recipes and draft on mount
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setSavedRecipes(getSavedRecipes());
    setSavedFeasts(getArchivedFeasts());

    // Load Draft
    const draft = getDraft();
    if (draft) {
      setAppState(draft.appState);
      setFeastName(draft.feastName);
      setGuestCount(draft.guestCount);
      setMenuItems(draft.menuItems);
      setPlan(draft.plan);
      if (draft.checkedItems) {
        setSavedCheckedItems(new Set(draft.checkedItems));
      }
    }
    setIsLoaded(true);
  }, []);

  const refreshSavedRecipes = () => {
    setSavedRecipes(getSavedRecipes());
    setSavedFeasts(getArchivedFeasts());
  };

  // Auto-Save Draft
  useEffect(() => {
    if (!isLoaded) return;

    const state: DraftState = {
      appState,
      feastName,
      guestCount,
      menuItems,
      plan,
      checkedItems: Array.from(savedCheckedItems)
    };
    saveDraft(state);
  }, [appState, feastName, guestCount, menuItems, plan, savedCheckedItems, isLoaded]);

  // --- Handlers ---

  const handleLoadFeast = (feast: SavedFeastPlan) => {
    if (plan && !confirm("Loading a saved feast will replace your current work. Continue?")) {
      return;
    }

    setAppState(AppState.VIEWING_PLAN);
    setFeastName(feast.occasion || feast.themeTitle);
    setGuestCount(feast.guestCount || 4);
    setMenuItems(feast.recipes.map(r => r.name));
    setPlan(feast);
    setShowSavedRecipes(false);
  };

  const handleArchiveFeast = () => {
    if (plan) {
      archiveFeast(plan);
      // Optional: Show a success toast or alert?
      // For now, we just clear the draft and reset
      clearDraft();
      resetApp(true); // true to skip clearing draft inside resetApp if we want separate logic, but here we just want a full reset relative to the UI
    }
  };

  const handleDiscardFeast = () => {
    if (confirm("Are you sure you want to discard this feast plan? This cannot be undone.")) {
      clearDraft();
      resetApp();
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemInput.trim()) {
      setMenuItems([...menuItems, newItemInput.trim()]);
      setNewItemInput('');
    }
  };

  const handleRemoveItem = (index: number) => {
    setMenuItems(menuItems.filter((_, i) => i !== index));
  };

  const handleAutoGenerate = async () => {
    if (!feastName) return;
    setIsSuggesting(true);
    setErrorMsg(null);
    try {
      const suggestions = await suggestMenu(feastName, guestCount);
      setMenuItems(suggestions);
    } catch (err) {
      setErrorMsg("Failed to generate ideas. Please try again.");
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleGeneratePlan = async () => {
    if (menuItems.length === 0) return;

    setAppState(AppState.GENERATING_PLAN);
    setErrorMsg(null);
    try {
      const result = await generateFeastPlan(menuItems, guestCount, feastName);
      setPlan(result);
      setAppState(AppState.VIEWING_PLAN);
      setActiveTab('overview');
    } catch (err) {
      setErrorMsg("Failed to generate the plan. Please check your API key or try again.");
      setAppState(AppState.BUILDING_MENU);
    }
  };

  const resetApp = (skipClearDraft = false) => {
    if (!skipClearDraft) {
      clearDraft(); // Ensure draft is gone on manual reset (if not coming from archive)
    }
    setAppState(AppState.BUILDING_MENU);
    setPlan(null);
    setFeastName('My Special Feast');
    setGuestCount(4);
    setMenuItems([]);
    setNewItemInput('');
    setSavedCheckedItems(new Set());
  };

  // --- Render Helpers ---

  const renderLoader = (message: string) => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4 animate-fade-in">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-emerald-200 rounded-full animate-ping opacity-20"></div>
        <div className="relative bg-white p-6 rounded-full shadow-xl border border-emerald-50">
          <Loader2 className="w-12 h-12 text-emerald-600 animate-spin" />
        </div>
      </div>
      <h3 className="text-3xl font-serif font-bold text-stone-900 mb-3">Orchestrating Your Feast</h3>
      <p className="text-stone-500 max-w-md mx-auto leading-relaxed">{message}</p>
    </div>
  );

  const renderMenuBuilder = () => (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Hero Section */}
      <div className="bg-white border-b border-stone-200 pb-16 pt-20 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600"></div>
        <div className="max-w-2xl mx-auto relative z-10 animate-slide-up">
          <div className="inline-flex items-center justify-center p-2 px-4 bg-stone-100 text-stone-600 rounded-full mb-6 shadow-sm border border-stone-200">
            <Sparkles className="w-4 h-4 mr-2 text-emerald-500" />
            <span className="font-semibold text-xs tracking-wider uppercase">AI Culinary Architect</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-stone-900 mb-6 leading-tight">
            Plan your next <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">Masterpiece</span>
          </h1>
          <p className="text-lg text-stone-500 font-light">
            Design a menu, and we’ll handle the recipes, shopping lists, and timing.
          </p>

          <button
            onClick={() => setShowSavedRecipes(!showSavedRecipes)}
            className={`mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all ${showSavedRecipes
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
              : 'bg-white text-emerald-700 border border-emerald-200 hover:border-emerald-400 shadow-sm'
              }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            My Cookbook
            {(savedRecipes.length > 0 || savedFeasts.length > 0) && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${showSavedRecipes ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'
                }`}>
                {savedRecipes.length + savedFeasts.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 -mt-10 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Panel: Controls */}
          <div className="lg:col-span-7 space-y-6">

            {/* Event Config Card */}
            <div className="bg-white p-8 rounded-2xl shadow-xl shadow-stone-200/50 border border-stone-100 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <h2 className="text-xl font-bold text-stone-800 mb-6 flex items-center">
                <span className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center mr-3 text-emerald-700 font-serif">1</span>
                The Occasion
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-wide mb-2 ml-1">What are we celebrating?</label>
                  <input
                    type="text"
                    value={feastName}
                    onChange={(e) => setFeastName(e.target.value)}
                    placeholder="e.g. Italian Dinner Party"
                    className="w-full px-4 py-3 bg-stone-50 rounded-xl border border-stone-200 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-serif text-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-wide mb-2 ml-1">Guests</label>
                  <div className="relative">
                    <Users className="absolute left-4 top-3.5 w-5 h-5 text-stone-400" />
                    <input
                      type="number"
                      min="1"
                      value={guestCount}
                      onChange={(e) => setGuestCount(parseInt(e.target.value) || 1)}
                      className="w-full pl-12 pr-4 py-3 bg-stone-50 rounded-xl border border-stone-200 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all text-lg font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Input Card */}
            <div className="bg-white p-8 rounded-2xl shadow-xl shadow-stone-200/50 border border-stone-100 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <h2 className="text-xl font-bold text-stone-800 mb-6 flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center mr-3 text-emerald-700 font-serif">2</span>
                  The Menu
                </div>
                <button
                  onClick={handleAutoGenerate}
                  disabled={isSuggesting || !feastName}
                  className="text-xs flex items-center text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors font-semibold disabled:opacity-50"
                >
                  {isSuggesting ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Wand2 className="w-3 h-3 mr-1" />}
                  {isSuggesting ? "Thinking..." : "Auto-Suggest"}
                </button>
              </h2>

              <form onSubmit={handleAddItem} className="relative mb-8">
                <input
                  type="text"
                  value={newItemInput}
                  onChange={(e) => setNewItemInput(e.target.value)}
                  placeholder="Add a dish (e.g. Beef Wellington)..."
                  className="w-full pl-6 pr-14 py-4 bg-stone-50 rounded-2xl border-2 border-dashed border-stone-300 focus:border-emerald-500 focus:bg-white focus:ring-0 outline-none transition-all text-lg"
                />
                <button
                  type="submit"
                  disabled={!newItemInput.trim()}
                  className="absolute right-2 top-2 bottom-2 aspect-square bg-stone-900 text-white rounded-xl hover:bg-emerald-600 disabled:opacity-30 disabled:hover:bg-stone-900 transition-colors flex items-center justify-center"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </form>

              {menuItems.length === 0 ? (
                <div className="text-center py-8 border-2 border-dotted border-stone-100 rounded-xl">
                  <UtensilsCrossed className="w-10 h-10 text-stone-200 mx-auto mb-3" />
                  <p className="text-stone-400 text-sm">Your menu is currently empty.<br />Add dishes manually or use the magic button.</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {menuItems.map((item, index) => (
                    <div key={index} className="group flex items-center bg-white pl-4 pr-2 py-2 rounded-full border border-stone-200 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all">
                      <span className="font-medium text-stone-700 mr-2">{item}</span>
                      <button
                        onClick={() => handleRemoveItem(index)}
                        className="p-1 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Preview & Action */}
          <div className="lg:col-span-5 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="sticky top-8 space-y-6">
              {/* Menu Card Preview */}
              <div className="bg-[#fffdf5] p-8 rounded-sm shadow-2xl transform rotate-1 border border-stone-200 relative">
                {/* Paper Texture Effect overlay (optional css tricks) */}
                <div className="text-center border-b-2 border-stone-900 pb-6 mb-6">
                  <h3 className="font-serif text-3xl font-bold text-stone-900 mb-2">{feastName || "Menu"}</h3>
                  <p className="text-stone-500 font-serif italic text-sm">A Feast for {guestCount}</p>
                </div>

                <div className="min-h-[200px] flex flex-col items-center justify-center space-y-4">
                  {menuItems.length > 0 ? (
                    menuItems.map((item, i) => (
                      <div key={i} className="text-lg font-serif text-stone-800 text-center w-full">
                        {item}
                      </div>
                    ))
                  ) : (
                    <span className="text-stone-300 italic font-serif">Dishes will appear here...</span>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-stone-200 text-center">
                  <p className="text-xs text-stone-400 font-serif uppercase tracking-widest">Bon Appétit</p>
                </div>
              </div>

              <button
                onClick={handleGeneratePlan}
                disabled={menuItems.length === 0}
                className="w-full py-5 bg-stone-900 hover:bg-emerald-600 text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-emerald-600/30 transition-all transform hover:-translate-y-1 flex items-center justify-center disabled:opacity-50 disabled:hover:bg-stone-900 disabled:hover:translate-y-0"
              >
                Generate Full Plan
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              {errorMsg && <p className="text-center text-red-500 text-sm bg-red-50 p-2 rounded-lg">{errorMsg}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Saved Recipes Section */}
      {showSavedRecipes && (
        <div className="max-w-6xl mx-auto px-4 py-12">
          {viewingSavedRecipe ? (
            <div className="space-y-6 animate-slide-up">
              <button
                onClick={() => setViewingSavedRecipe(null)}
                className="flex items-center gap-2 text-stone-500 hover:text-stone-700 transition-colors mb-4"
              >
                <ArrowRight className="w-4 h-4 rotate-180" />
                Back to Cookbook
              </button>
              <RecipeCard recipe={viewingSavedRecipe} onSaveChange={refreshSavedRecipes} />
            </div>
          ) : (
            <SavedRecipes
              recipes={savedRecipes}
              feasts={savedFeasts}
              onViewRecipe={(recipe) => setViewingSavedRecipe(recipe)}
              onLoadFeast={handleLoadFeast}
              onDelete={refreshSavedRecipes}
            />
          )}
        </div>
      )}
    </div>
  );

  const renderDashboard = () => {
    if (!plan) return null;

    const allIngredients = plan.recipes.flatMap(r => r.ingredients);

    return (
      <div className="min-h-screen bg-stone-50 pb-20 animate-fade-in">
        {/* Sticky Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-stone-200 sticky top-0 z-40 transition-all">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between h-auto md:h-20 py-4 md:py-0">
              <div className="flex items-center gap-4">
                <button onClick={resetApp} className="p-2 -ml-2 hover:bg-stone-100 rounded-full text-stone-400 hover:text-stone-600 transition-colors">
                  <ArrowRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <h1 className="text-xl font-serif font-bold text-stone-900 leading-none">{plan.themeTitle}</h1>
                  <div className="flex items-center text-xs text-stone-500 mt-1">
                    <Users className="w-3 h-3 mr-1" />
                    {guestCount} Guests
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleArchiveFeast}
                  className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors"
                  title="Save for future"
                >
                  <BookmarkCheck className="w-4 h-4" />
                  <span className="hidden sm:inline">Save Feast</span>
                </button>
                <button
                  onClick={handleDiscardFeast}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white border border-stone-200 text-stone-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-lg text-sm font-medium transition-colors"
                  title="Discard and start over"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Discard</span>
                </button>
              </div>

              <div className="flex items-center gap-2 mt-4 md:mt-0 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                {[
                  { id: 'overview', label: 'Overview', icon: UtensilsCrossed },
                  { id: 'recipes', label: 'Recipes', icon: BookOpen },
                  { id: 'shopping', label: 'Shopping', icon: ShoppingBag },
                  { id: 'timeline', label: 'Timeline', icon: Calendar },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap
                        ${activeTab === tab.id
                        ? 'bg-stone-900 text-white shadow-md'
                        : 'text-stone-500 hover:bg-stone-100 hover:text-stone-900'}`}
                  >
                    <tab.icon className={`w-4 h-4 mr-2 ${activeTab === tab.id ? 'text-emerald-400' : ''}`} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

          {activeTab === 'overview' && (
            <div className="space-y-12 animate-slide-up">
              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.03)] border border-stone-100 flex items-center gap-4">
                  <div className="p-4 bg-emerald-50 rounded-full text-emerald-600"><ChefHat className="w-8 h-8" /></div>
                  <div>
                    <div className="text-3xl font-bold text-stone-900">{plan.recipes.length}</div>
                    <div className="text-sm font-medium text-stone-500 uppercase tracking-wide">Dishes</div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.03)] border border-stone-100 flex items-center gap-4">
                  <div className="p-4 bg-orange-50 rounded-full text-orange-500"><ShoppingBag className="w-8 h-8" /></div>
                  <div>
                    <div className="text-3xl font-bold text-stone-900">{allIngredients.length}</div>
                    <div className="text-sm font-medium text-stone-500 uppercase tracking-wide">Ingredients</div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.03)] border border-stone-100 flex items-center gap-4">
                  <div className="p-4 bg-stone-100 rounded-full text-stone-600"><Receipt className="w-8 h-8" /></div>
                  <div>
                    <div className="text-3xl font-bold text-stone-900 font-mono">LKR {plan.totalEstimatedCost.toLocaleString()}</div>
                    <div className="text-sm font-medium text-stone-500 uppercase tracking-wide">Est. Total</div>
                  </div>
                </div>
              </div>

              {/* Menu List */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-serif font-bold text-stone-900">The Menu</h2>
                  <button onClick={() => setActiveTab('recipes')} className="text-emerald-600 font-medium hover:underline flex items-center">
                    View Details <ArrowRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {plan.recipes.map((r, i) => (
                    <div
                      key={r.id}
                      onClick={() => setActiveTab('recipes')}
                      className="cursor-pointer group bg-white p-6 rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all duration-300 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ChefHat className="w-20 h-20 text-emerald-500" />
                      </div>
                      <div className="relative z-10">
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2 block">Dish {i + 1}</span>
                        <h3 className="font-serif font-bold text-xl text-stone-900 mb-2 group-hover:text-emerald-800 transition-colors">{r.name}</h3>
                        <p className="text-sm text-stone-500 line-clamp-2 mb-4">{r.description}</p>
                        <div className="flex items-center gap-4 text-xs font-medium text-stone-400">
                          <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {r.prepTime}</span>
                          <span className="flex items-center"><Flame className="w-3 h-3 mr-1" /> {r.cookTime}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'recipes' && (
            <div className="space-y-8 animate-slide-up">
              {plan.recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}

          {activeTab === 'shopping' && (
            <div className="animate-slide-up">
              <ShoppingList
                ingredients={allIngredients}
                sources={plan.sources}
                checkedItems={savedCheckedItems}
                onToggleItem={(id) => {
                  const newChecked = new Set(savedCheckedItems);
                  if (newChecked.has(id)) {
                    newChecked.delete(id);
                  } else {
                    newChecked.add(id);
                  }
                  setSavedCheckedItems(newChecked);
                }}
              />
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="animate-slide-up">
              <Timeline events={plan.timeline} />
            </div>
          )}
        </main>
      </div>
    );
  };

  return (
    <>
      {appState === AppState.BUILDING_MENU && renderMenuBuilder()}

      {appState === AppState.GENERATING_PLAN && renderLoader("Consulting digital chefs and market prices...")}

      {appState === AppState.VIEWING_PLAN && renderDashboard()}
    </>
  );
}

export default App;