import React, { useState } from 'react';
import { Ingredient } from '../types';
import { Check, ShoppingCart, Globe, ArrowUpRight } from 'lucide-react';

interface ShoppingListProps {
  ingredients: Ingredient[];
  sources?: string[];
}

type GroupedIngredient = Ingredient & { id: string };

const ShoppingList: React.FC<ShoppingListProps> = ({ ingredients, sources }) => {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  // Group by Category (Aisles)
  const grouped = ingredients.reduce((acc, ing, idx) => {
    const key = ing.category || 'Other';
    if (!acc[key]) acc[key] = [];
    acc[key].push({ ...ing, id: `${ing.name}-${idx}` });
    return acc;
  }, {} as Record<string, GroupedIngredient[]>);

  const toggleItem = (id: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(id)) {
      newChecked.delete(id);
    } else {
      newChecked.add(id);
    }
    setCheckedItems(newChecked);
  };

  const totalCost = ingredients.reduce((sum, i) => sum + i.estimatedPrice, 0);
  const checkedCost = ingredients.reduce((sum, i, idx) => {
    const id = `${i.name}-${idx}`;
    return checkedItems.has(id) ? sum + i.estimatedPrice : sum;
  }, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Summary Card */}
      <div className="bg-stone-900 text-white rounded-2xl p-6 md:p-8 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-500/20 rounded-full">
                <ShoppingCart className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
                <h2 className="text-3xl font-serif font-bold">Shopping List</h2>
                <div className="flex items-center gap-2 mt-1 text-stone-400 text-sm">
                    <div className="h-1.5 w-24 bg-stone-800 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-emerald-500 transition-all duration-500" 
                            style={{ width: `${(checkedItems.size / ingredients.length) * 100}%`}}
                        ></div>
                    </div>
                    <span>{checkedItems.size}/{ingredients.length} items</span>
                </div>
            </div>
        </div>
        
        <div className="flex items-center gap-8 bg-white/5 px-6 py-4 rounded-xl border border-white/10">
            <div className="text-right">
                <div className="text-xs text-stone-400 uppercase tracking-wider mb-1">Total Estimated</div>
                <div className="text-xl font-bold text-white font-mono">LKR {totalCost.toLocaleString()}</div>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div className="text-right">
                <div className="text-xs text-stone-400 uppercase tracking-wider mb-1">Left to Buy</div>
                <div className="text-xl font-bold text-emerald-400 font-mono">LKR {(totalCost - checkedCost).toLocaleString()}</div>
            </div>
        </div>
      </div>

      {/* Grid of Aisles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(grouped).map(([category, items]: [string, GroupedIngredient[]]) => {
            const allChecked = items.every(i => checkedItems.has(i.id));
            
            return (
                <div key={category} className={`bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border transition-all duration-300 ${allChecked ? 'border-emerald-100 opacity-60' : 'border-stone-100 hover:border-emerald-200 hover:shadow-md'}`}>
                    <div className="px-5 py-3 border-b border-stone-50 flex justify-between items-center bg-stone-50/50 rounded-t-xl">
                        <h3 className="font-bold text-stone-800 text-sm uppercase tracking-wide">{category}</h3>
                        <span className="text-xs font-bold text-stone-400 bg-white border border-stone-100 px-2 py-0.5 rounded-full shadow-sm">{items.length}</span>
                    </div>
                    <ul className="p-2">
                        {items.map((item) => {
                            const isChecked = checkedItems.has(item.id);
                            return (
                                <li 
                                    key={item.id} 
                                    onClick={() => toggleItem(item.id)}
                                    className={`group flex items-start cursor-pointer p-3 rounded-lg transition-all mb-1 ${isChecked ? 'bg-stone-50' : 'hover:bg-emerald-50/30'}`}
                                >
                                    <div className={`mt-0.5 mr-3 w-5 h-5 rounded border flex items-center justify-center transition-all flex-shrink-0 ${isChecked ? 'bg-emerald-500 border-emerald-500' : 'border-stone-300 bg-white group-hover:border-emerald-400'}`}>
                                        {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <div className={`text-sm font-medium transition-colors ${isChecked ? 'text-stone-400 line-through decoration-stone-300' : 'text-stone-800'}`}>
                                            {item.name}
                                        </div>
                                        <div className="text-xs text-stone-500 mt-0.5">
                                            {item.amount} {item.unit}
                                        </div>
                                    </div>
                                    <div className={`text-xs font-mono font-medium whitespace-nowrap ml-2 ${isChecked ? 'text-stone-300' : 'text-stone-400'}`}>
                                        {item.estimatedPrice.toLocaleString()}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            );
        })}
      </div>

      {sources && sources.length > 0 && (
          <div className="mt-12 bg-stone-100 rounded-xl p-6 border border-stone-200">
            <h4 className="text-sm font-bold text-stone-600 uppercase tracking-wide mb-4 flex items-center">
              <Globe className="w-4 h-4 mr-2" />
              Pricing Sources
            </h4>
            <div className="flex flex-wrap gap-3">
              {sources.map((url, idx) => {
                try {
                  const domain = new URL(url).hostname.replace('www.', '');
                  return (
                    <a 
                      key={idx} 
                      href={url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-center text-xs font-medium bg-white text-stone-600 px-3 py-2 rounded-lg hover:text-emerald-700 hover:shadow-sm transition-all border border-stone-200 hover:border-emerald-200 truncate max-w-xs"
                    >
                      {domain}
                      <ArrowUpRight className="w-3 h-3 ml-1.5 opacity-30 group-hover:opacity-100 transition-opacity" />
                    </a>
                  );
                } catch {
                  return null;
                }
              })}
            </div>
            <p className="text-xs text-stone-400 mt-3">
                * Prices are retrieved from online listings and may vary by location and date.
            </p>
          </div>
        )}
    </div>
  );
};

export default ShoppingList;