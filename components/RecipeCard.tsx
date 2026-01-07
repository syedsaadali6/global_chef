
import React, { useEffect } from 'react';
import { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Escape key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  return (
    <div className="bg-white rounded-3xl overflow-hidden recipe-card-shadow transition-all duration-300 hover:-translate-y-1 border border-gray-100 flex flex-col h-full">
      <div className="p-6 flex-1">
        <div className="flex justify-between items-start mb-4">
          <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full uppercase tracking-wider">
            {recipe.mealType}
          </span>
          <span className="text-gray-400 text-xs font-medium uppercase tracking-widest">
            {recipe.origin}
          </span>
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-2 leading-tight">
          {recipe.name}
        </h3>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {recipe.description}
        </p>

        <div className="flex items-center text-gray-500 text-xs mb-4">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {recipe.prepTime}
        </div>
      </div>

      <div className="px-6 pb-6 mt-auto">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          className="w-full py-3 bg-gray-50 text-gray-700 font-semibold rounded-2xl hover:bg-orange-500 hover:text-white transition-colors duration-200 flex justify-center items-center gap-2 group"
        >
          View Full Recipe
          <svg className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div 
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setIsOpen(false)}
        >
          <div 
            className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[85vh] overflow-hidden recipe-card-shadow animate-in slide-in-from-bottom-4 duration-300 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-100 px-8 py-6 flex justify-between items-center z-10">
              <div>
                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.2em] mb-1 block">
                  {recipe.mealType} • {recipe.origin}
                </span>
                <h2 className="text-2xl font-black text-gray-900 leading-tight">{recipe.name}</h2>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                className="p-3 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all text-gray-400 hover:text-gray-900"
                aria-label="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-8 space-y-10 overflow-y-auto no-scrollbar">
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.25em] mb-4">Ingredients</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                  {recipe.ingredients.map((ing, idx) => (
                    <li key={idx} className="flex items-start gap-4 text-gray-800">
                      <div className="min-w-[8px] h-[8px] rounded-full bg-orange-400 mt-[6px]"></div>
                      <span className="text-sm font-medium leading-relaxed">{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.25em] mb-6">Instructions</h4>
                <div className="space-y-6">
                  {recipe.instructions.map((step, idx) => (
                    <div key={idx} className="flex gap-6 group">
                      <span className="flex-shrink-0 w-8 h-8 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center text-sm font-black group-hover:bg-orange-500 group-hover:text-white transition-all">
                        {idx + 1}
                      </span>
                      <p className="text-sm text-gray-700 leading-[1.8] font-medium pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-6 border-t border-gray-50 flex items-center justify-between text-gray-400 italic text-xs">
                <span>Cooking Time: {recipe.prepTime}</span>
                <span>Enjoy your homemade {recipe.origin} meal!</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeCard;
