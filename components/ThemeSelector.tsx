import React from 'react';
import { MenuTheme } from '../types';
import { ChefHat, DollarSign, Users, ArrowRight } from 'lucide-react';

interface ThemeSelectorProps {
  themes: MenuTheme[];
  onSelect: (theme: MenuTheme) => void;
  onBack: () => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ themes, onSelect, onBack }) => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Select Your Menu</h2>
        <p className="text-gray-600">We've curated these options based on your preferences.</p>
        <button 
          onClick={onBack}
          className="mt-4 text-sm text-emerald-600 hover:text-emerald-700 underline"
        >
          &larr; Start Over
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {themes.map((theme) => (
          <div 
            key={theme.id}
            className="group relative bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            
            <div className="p-6 flex-grow">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide
                  ${theme.difficulty === 'Easy' ? 'bg-green-100 text-green-700' : 
                    theme.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 
                    'bg-red-100 text-red-700'}`}>
                  {theme.difficulty}
                </span>
                <span className="flex items-center text-sm text-gray-500">
                  <DollarSign className="w-4 h-4 mr-1" />
                  {theme.estimatedTotalCost}
                </span>
              </div>

              <h3 className="text-xl font-serif font-bold text-gray-900 mb-3 group-hover:text-emerald-700 transition-colors">
                {theme.title}
              </h3>
              
              <p className="text-gray-600 text-sm mb-6 line-clamp-3">
                {theme.description}
              </p>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Menu Highlights</h4>
                <ul className="space-y-1">
                  {theme.dishes.slice(0, 4).map((dish, idx) => (
                    <li key={idx} className="flex items-start text-sm text-gray-700">
                      <ChefHat className="w-4 h-4 mr-2 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{dish}</span>
                    </li>
                  ))}
                  {theme.dishes.length > 4 && (
                    <li className="text-xs text-gray-400 italic pl-6">+ {theme.dishes.length - 4} more items</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="p-6 pt-0 mt-auto">
              <button
                onClick={() => onSelect(theme)}
                className="w-full py-3 px-4 bg-gray-50 hover:bg-emerald-600 text-gray-900 hover:text-white rounded-xl font-medium transition-all duration-200 flex items-center justify-center group-hover:shadow-md"
              >
                Select Plan
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;