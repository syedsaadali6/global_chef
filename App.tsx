
import React, { useState } from 'react';
import { MealPlan, Recipe, SelectionMode } from './types';
import { generateMealPlan, getRandomRecipe } from './services/geminiService';
import RecipeCard from './components/RecipeCard';
import ChatBot from './components/ChatBot';

const COUNTRIES = [
  "Pakistan 🇵🇰", 
  "Palestine 🇵🇸",
  "Argentina 🇦🇷",
  "United Kingdom 🇬🇧", 
  "Italy 🇮🇹", 
  "France 🇫🇷", 
  "Spain 🇪🇸", 
  "Germany 🇩🇪", 
  "Turkey 🇹🇷", 
  "Greece 🇬🇷",
  "Mexico 🇲🇽", 
  "Japan 🇯🇵", 
  "China 🇨🇳", 
  "Thailand 🇹🇭", 
  "India 🇮🇳", 
  "USA 🇺🇸", 
  "Brazil 🇧🇷", 
  "Morocco 🇲🇦", 
  "Vietnam 🇻🇳",
  "Norway 🇳🇴",
  "Sweden 🇸🇪",
  "Ireland 🇮🇪",
  "Portugal 🇵🇹"
];

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState('');
  const [selectionMode, setSelectionMode] = useState<SelectionMode>(SelectionMode.GLOBAL);
  const [targetCountry, setTargetCountry] = useState('');
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [randomRecipe, setRandomRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingredients.trim()) return;
    if (selectionMode === SelectionMode.COUNTRY && !targetCountry.trim()) {
      setError("Please select or enter a country.");
      return;
    }

    setLoading(true);
    setError(null);
    setRandomRecipe(null);
    try {
      const plan = await generateMealPlan(ingredients, selectionMode, targetCountry);
      setMealPlan(plan);
    } catch (err) {
      console.error(err);
      setError('Failed to generate recipes. Please try with different ingredients.');
    } finally {
      setLoading(false);
    }
  };

  const handleSurpriseMe = async () => {
    setLoading(true);
    setError(null);
    setMealPlan(null);
    try {
      const recipe = await getRandomRecipe();
      setRandomRecipe(recipe);
    } catch (err) {
      console.error(err);
      setError('Failed to find a surprise recipe. Try again!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-[#fafafa]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => { setMealPlan(null); setRandomRecipe(null); }}>
            <div className="w-10 h-10 bg-orange-500 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg shadow-orange-200 transition-transform group-hover:scale-110">
              🍲
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Global Chef</h1>
          </div>
          <div className="flex items-center gap-4">
             <button 
              onClick={handleSurpriseMe}
              className="text-xs font-bold uppercase tracking-widest text-orange-600 hover:text-orange-700 transition-colors px-4 py-2 bg-orange-50 rounded-full"
            >
              Surprise Me!
            </button>
            <div className="hidden sm:block text-xs text-gray-400 font-medium">
              Powered by Gemini AI
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-block px-4 py-1.5 mb-6 bg-orange-100 text-orange-700 rounded-full text-xs font-bold uppercase tracking-[0.2em]">
            Global Flavors • What do you like to eat today?
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
            Kitchen <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">Magic</span> with AI
          </h2>
          <p className="text-lg text-gray-600 mb-10 leading-relaxed">
            Choose your preference and ingredients, then watch as our AI creates a unique culinary experience.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <button 
              onClick={() => setSelectionMode(SelectionMode.GLOBAL)}
              className={`p-4 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-2 ${
                selectionMode === SelectionMode.GLOBAL 
                  ? 'border-orange-500 bg-orange-50 shadow-lg shadow-orange-100' 
                  : 'border-gray-100 bg-white hover:border-orange-200'
              }`}
            >
              <span className="text-2xl">🌍</span>
              <span className="font-bold text-sm">Globally</span>
            </button>
            <button 
              onClick={() => setSelectionMode(SelectionMode.COUNTRY)}
              className={`p-4 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-2 ${
                selectionMode === SelectionMode.COUNTRY 
                  ? 'border-orange-500 bg-orange-50 shadow-lg shadow-orange-100' 
                  : 'border-gray-100 bg-white hover:border-orange-200'
              }`}
            >
              <span className="text-2xl">🏳️</span>
              <span className="font-bold text-sm">Specific Country</span>
            </button>
          </div>

          <form onSubmit={handleGenerate} className="bg-white p-8 rounded-[3rem] shadow-2xl border border-gray-100 space-y-6 transition-all hover:shadow-orange-100/50">
            {selectionMode === SelectionMode.COUNTRY && (
              <div className="animate-in fade-in slide-in-from-top-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-4 mb-2 block text-left">Which country's food?</label>
                <div className="relative">
                  <input 
                    list="countries-list"
                    value={targetCountry}
                    onChange={(e) => setTargetCountry(e.target.value)}
                    placeholder="Type or select a country..."
                    className="w-full px-6 py-4 bg-gray-50 border-none rounded-3xl text-gray-900 focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all outline-none"
                  />
                  <datalist id="countries-list">
                    {COUNTRIES.map(c => <option key={c} value={c} />)}
                  </datalist>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="text-left">
                <label className="text-xs font-bold text-gray-400 uppercase ml-4 mb-2 block">What's in your pantry?</label>
                <textarea
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  placeholder="e.g., eggs, chicken, yogurt, spices, rice..."
                  className="w-full px-6 py-4 bg-gray-50 border-none rounded-3xl text-gray-900 focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all outline-none resize-none h-40"
                  required
                />
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-4 bg-gray-900 text-white font-bold rounded-3xl hover:bg-orange-500 transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-3 disabled:opacity-70 shadow-xl shadow-gray-200"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Chef is thinking...</span>
                  </div>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate My Meals
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={handleSurpriseMe}
                disabled={loading}
                className="px-8 py-4 bg-orange-100 text-orange-700 font-bold rounded-3xl hover:bg-orange-200 transition-all duration-300 transform active:scale-95 disabled:opacity-70"
              >
                🎲 Surprise Me
              </button>
            </div>
          </form>
          {error && <p className="mt-6 text-red-500 text-sm font-semibold bg-red-50 py-2 px-4 rounded-full inline-block">{error}</p>}
        </div>

        {/* Recipe Results */}
        {(mealPlan || randomRecipe) && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 mb-16">
            <div className="flex items-center justify-between border-b border-gray-100 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-600">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">
                    {randomRecipe ? "Chef's Surprise Discovery" : `${selectionMode === SelectionMode.GLOBAL ? 'Global' : targetCountry} Selection`}
                  </h3>
                  <p className="text-gray-500 text-sm font-medium">Curated unique flavours for your palate</p>
                </div>
              </div>
            </div>

            {mealPlan && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <RecipeCard recipe={mealPlan.breakfast} />
                <RecipeCard recipe={mealPlan.lunch} />
                <RecipeCard recipe={mealPlan.dinner} />
              </div>
            )}

            {randomRecipe && (
              <div className="max-w-md mx-auto">
                <RecipeCard recipe={randomRecipe} />
              </div>
            )}
          </div>
        )}

        {/* Pakistani Food Chat Section */}
        <div className="max-w-3xl mx-auto mb-20">
          <div className="bg-orange-50 border border-orange-100 rounded-[2.5rem] p-8 sm:p-12 text-center shadow-sm">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 px-4 leading-tight">
              Are you from Pakistan or want to enjoy Pakistani food? Let's have a chat!
            </h3>
            <p className="text-gray-600 mb-8 max-w-xl mx-auto px-4">
              Get authentic advice on Masalas, Biryani secrets, or finding the perfect Desi breakfast recipes with our specialist.
            </p>
            <div className="text-left px-2 sm:px-6">
              <ChatBot 
                isInline={true} 
                name="Pakistani Food Expert" 
                initialMessage="Assalam-o-Alaikum! I'm here to help you explore the rich and spicy world of Pakistani cuisine. I can give you clear, step-by-step recipes for any Desi dish you like!"
                placeholder="Ask about Nihari, Biryani, Chai, or snacks..."
              />
            </div>
          </div>
        </div>

        {!mealPlan && !randomRecipe && !loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 opacity-20 grayscale pointer-events-none mb-20">
             {[1,2,3].map(i => (
               <div key={i} className="h-80 bg-gray-200 rounded-[2.5rem] animate-pulse"></div>
             ))}
          </div>
        )}
      </main>

      <ChatBot name="Fiza" />
    </div>
  );
};

export default App;
