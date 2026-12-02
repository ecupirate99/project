import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Star, Users, ShoppingCart, Receipt, Warehouse, Package, BarChart3, Send } from 'lucide-react';
import { sampleQuestions, categoryMeta } from '../data/sampleQuestions';
import SampleQuestionCard from '../components/SampleQuestionCard';
import type { SampleQuestion } from '../types';

const icons = { customers: Users, orders: ShoppingCart, invoices: Receipt, inventory: Warehouse, products: Package, intelligence: BarChart3 };
const FAV_KEY = 'rivet.favoriteQuestions';

export default function SampleQuestions() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));

  const toggleFav = (q: SampleQuestion) => {
    const next = favorites.includes(q.id) ? favorites.filter((f) => f !== q.id) : [...favorites, q.id];
    setFavorites(next);
    localStorage.setItem(FAV_KEY, JSON.stringify(next));
  };

  // Clicking a sample question opens Ask Rivet with the question pre-filled.
  const ask = (text: string) => navigate('/ask', { state: { prefill: text } });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sampleQuestions.filter((s) => !q || s.text.toLowerCase().includes(q) || categoryMeta[s.category].label.toLowerCase().includes(q));
  }, [query]);

  const categories = Object.keys(categoryMeta) as SampleQuestion['category'][];

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sample questions"
          className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-12 pr-4 text-base focus:border-steel focus:outline-none focus:ring-2 focus:ring-steel/20 min-h-[48px] dark:border-white/15 dark:bg-white/5 dark:text-white"
        />
      </div>

      {favorites.length > 0 && !query && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy dark:text-white"><Star className="h-4 w-4 text-amber-500" /> Favorite questions</h2>
          <div className="grid gap-2 md:grid-cols-2">
            {sampleQuestions.filter((s) => favorites.includes(s.id)).map((s) => (
              <SampleQuestionCard key={s.id} question={s} onSelect={ask} />
            ))}
          </div>
        </section>
      )}

      {categories.map((cat) => {
        const items = filtered.filter((s) => s.category === cat);
        if (items.length === 0) return null;
        const Icon = icons[cat];
        return (
          <section key={cat} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-navy">
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-steel/10 text-steel dark:bg-sky-400/15 dark:text-sky-300"><Icon className="h-5 w-5" /></div>
              <div>
                <h2 className="font-semibold text-navy dark:text-white">{categoryMeta[cat].label}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{categoryMeta[cat].description}</p>
              </div>
            </div>
            <div className="grid gap-2">
              {items.map((s) => (
                <div key={s.id} className="flex items-center gap-2">
                  <div className="flex-1"><SampleQuestionCard question={s} onSelect={ask} /></div>
                  <button
                    onClick={() => toggleFav(s)}
                    aria-label={favorites.includes(s.id) ? 'Remove favorite' : 'Add favorite'}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                  >
                    <Star className={`h-4 w-4 ${favorites.includes(s.id) ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/15 dark:bg-navy">
          <Send className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-medium text-navy dark:text-white">No sample questions match "{query}"</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Try a shorter word like "orders" or "inventory", or ask Rivet directly.</p>
        </div>
      )}
    </div>
  );
}
