import React, { useState, useEffect } from 'react';
import { Recipe } from '../types';
import { Clock, Users, Flame, Timer, Play, Pause, RotateCcw, Pencil, Check, SkipForward, Lightbulb, ChefHat, Bookmark, BookmarkCheck } from 'lucide-react';
import { saveRecipe, deleteRecipe, isRecipeSaved } from '../services/storageService';

interface RecipeCardProps {
  recipe: Recipe;
  onSaveChange?: () => void;
}

const StepTimer: React.FC<{ minutes: number; label: string }> = ({ minutes: initialMinutes, label }) => {
  const [totalSeconds, setTotalSeconds] = useState(initialMinutes * 60);
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(initialMinutes.toString());

  const playNotification = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(`Timer for ${label} completed`);
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    let interval: number | undefined;

    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsFinished(true);
            setIsActive(false);
            playNotification();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setIsFinished(false);
    setTimeLeft(totalSeconds);
  };

  const handleSkip = () => {
    setIsActive(false);
    setIsFinished(true);
    setTimeLeft(0);
  };

  const handleSaveEdit = () => {
    const newVal = parseFloat(editValue);
    if (!isNaN(newVal) && newVal > 0) {
      const newSeconds = Math.floor(newVal * 60);
      setTotalSeconds(newSeconds);
      setTimeLeft(newSeconds);
      setIsEditing(false);
      setIsFinished(false);
      setIsActive(false);
    } else {
      setIsEditing(false); // revert if invalid
      setEditValue((totalSeconds / 60).toString());
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 100;

  return (
    <div className={`mt-3 w-full border border-dashed rounded-lg overflow-hidden transition-all duration-300 ${isFinished ? 'bg-emerald-50/50 border-emerald-300' : 'bg-stone-50 border-stone-300'}`}>

      {/* Header / Controls */}
      <div className="p-3 flex items-center justify-between">

        {/* Time Display or Edit Input */}
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full transition-colors ${isFinished ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-stone-500 shadow-sm'}`}>
            <Timer className="w-4 h-4" />
          </div>

          {isEditing ? (
            <div className="flex items-center">
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-16 px-1 py-0.5 border-b border-stone-400 bg-transparent text-lg font-mono font-bold focus:border-emerald-500 outline-none"
                autoFocus
              />
              <span className="ml-1 text-sm text-stone-500">min</span>
              <button onClick={handleSaveEdit} className="ml-2 text-emerald-600 hover:text-emerald-700">
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-baseline gap-2">
              <span className={`font-mono text-lg font-bold tabular-nums ${isFinished ? 'text-emerald-700' : 'text-stone-800'}`}>
                {isFinished ? "Done" : formatTime(timeLeft)}
              </span>
              {!isFinished && <span className="text-xs text-stone-400 uppercase tracking-wider">Timer</span>}
            </div>
          )}
        </div>

        {/* Buttons */}
        {!isEditing && (
          <div className="flex items-center gap-1">
            {!isFinished ? (
              <>
                <button
                  onClick={() => {
                    setEditValue((totalSeconds / 60).toString());
                    setIsEditing(true);
                  }}
                  disabled={isActive}
                  className={`p-1.5 rounded hover:bg-black/5 transition-colors ${isActive ? 'text-stone-300 cursor-not-allowed' : 'text-stone-400'}`}
                  title="Edit"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={handleSkip}
                  className="p-1.5 rounded hover:bg-black/5 text-stone-400 transition-colors"
                  title="Skip"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={toggleTimer}
                  className={`ml-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm flex items-center gap-1 ${isActive ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                >
                  {isActive ? <><Pause className="w-3 h-3 fill-current" /> Pause</> : <><Play className="w-3 h-3 fill-current" /> Start</>}
                </button>
              </>
            ) : (
              <button
                onClick={resetTimer}
                className="flex items-center px-3 py-1.5 rounded-full bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 transition-all shadow-sm text-xs font-medium"
              >
                <RotateCcw className="w-3 h-3 mr-1.5" />
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {!isFinished && !isEditing && (
        <div className="h-0.5 w-full bg-stone-200">
          <div
            className="h-full bg-emerald-500 transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      )}
    </div>
  );
};

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSaveChange }) => {
  const [isSaved, setIsSaved] = useState(false);
  const [saveAnimation, setSaveAnimation] = useState(false);
  const totalCost = recipe.ingredients.reduce((sum, item) => sum + item.estimatedPrice, 0);

  useEffect(() => {
    setIsSaved(isRecipeSaved(recipe.id));
  }, [recipe.id]);

  const handleToggleSave = () => {
    if (isSaved) {
      deleteRecipe(recipe.id);
      setIsSaved(false);
    } else {
      saveRecipe(recipe);
      setIsSaved(true);
      setSaveAnimation(true);
      setTimeout(() => setSaveAnimation(false), 600);
    }
    onSaveChange?.();
  };

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-stone-100 overflow-hidden group hover:shadow-lg transition-shadow duration-300">
      <div className="p-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-3xl font-serif font-bold text-stone-900 leading-tight mb-2">{recipe.name}</h3>
            <p className="text-stone-500 text-sm leading-relaxed max-w-2xl">{recipe.description}</p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={handleToggleSave}
              className={`p-3 rounded-xl transition-all duration-300 ${isSaved
                ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'
                : 'bg-stone-100 text-stone-400 hover:bg-stone-200 hover:text-stone-600'
                } ${saveAnimation ? 'scale-125' : ''}`}
              title={isSaved ? 'Remove from saved' : 'Save recipe'}
            >
              {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
            </button>
            <div className="flex items-center bg-stone-50 px-3 py-2 rounded-lg border border-stone-100">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider mr-2">Est. Cost</span>
              <span className="font-mono font-bold text-emerald-700">LKR {totalCost.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Meta Stats Bar */}
        <div className="flex flex-wrap gap-6 border-y border-stone-100 py-4 mb-8">
          <div className="flex items-center text-stone-600">
            <Clock className="w-4 h-4 mr-2 text-emerald-600" />
            <span className="text-xs font-bold uppercase tracking-wide mr-2 text-stone-400">Prep</span>
            <span className="font-medium">{recipe.prepTime}</span>
          </div>
          <div className="flex items-center text-stone-600">
            <Flame className="w-4 h-4 mr-2 text-orange-500" />
            <span className="text-xs font-bold uppercase tracking-wide mr-2 text-stone-400">Cook</span>
            <span className="font-medium">{recipe.cookTime}</span>
          </div>
          <div className="flex items-center text-stone-600">
            <Users className="w-4 h-4 mr-2 text-blue-500" />
            <span className="text-xs font-bold uppercase tracking-wide mr-2 text-stone-400">Serves</span>
            <span className="font-medium">{recipe.servings}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Ingredients Column */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h4 className="font-serif text-xl font-bold text-stone-900 mb-5 flex items-center">
                <span className="w-8 h-1 bg-emerald-500 mr-3 rounded-full"></span>
                Ingredients
              </h4>
              <ul className="space-y-0">
                {recipe.ingredients.map((ing, idx) => (
                  <li key={idx} className="flex justify-between items-baseline py-3 border-b border-stone-100 last:border-0 hover:bg-stone-50 px-2 -mx-2 rounded transition-colors">
                    <span className="text-stone-800 font-medium">
                      {ing.name}
                    </span>
                    <div className="text-right ml-4">
                      <span className="text-stone-500 text-sm mr-3">{ing.amount} {ing.unit}</span>
                      <span className="text-xs text-stone-300 font-mono">LKR {ing.estimatedPrice.toLocaleString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* TIPS SECTION */}
            {recipe.tips && recipe.tips.length > 0 && (
              <div className="bg-amber-50 rounded-xl p-5 border border-amber-100 relative mt-6">
                <div className="absolute -top-3 -left-3 bg-white p-1.5 rounded-full border border-amber-100 shadow-sm text-amber-500">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-amber-900 mb-3 text-sm uppercase tracking-wide ml-2">Chef's Secret</h4>
                <ul className="space-y-3">
                  {recipe.tips.map((tip, idx) => (
                    <li key={idx} className="text-sm text-amber-800/80 leading-relaxed pl-3 border-l-2 border-amber-200">
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Vertical Divider for large screens */}
          <div className="hidden lg:block lg:col-span-1 border-l border-stone-100 mx-auto h-full"></div>

          {/* Steps Column */}
          <div className="lg:col-span-6">
            <h4 className="font-serif text-xl font-bold text-stone-900 mb-6 flex items-center">
              <span className="w-8 h-1 bg-stone-300 mr-3 rounded-full"></span>
              Method
            </h4>
            <div className="space-y-8">
              {recipe.steps.map((step, index) => (
                <div key={step.stepNumber} className="group">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 mt-1">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-stone-100 text-stone-500 font-serif font-bold text-lg group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                        {step.stepNumber}
                      </span>
                    </div>
                    <div className="flex-grow">
                      <p className="text-stone-700 leading-7 text-[15px]">
                        {step.instruction}
                      </p>
                      {step.timerMinutes && step.timerMinutes > 0 && (
                        <StepTimer minutes={step.timerMinutes} label={step.timerTitle || step.instruction} />
                      )}
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-center pt-8 opacity-40">
                <ChefHat className="w-8 h-8 text-stone-300" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;