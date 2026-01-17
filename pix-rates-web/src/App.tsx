import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utils
function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// Icons
const TrendingUp = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);

const TrendingDown = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-400">
    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
    <polyline points="17 18 23 18 23 12"></polyline>
  </svg>
);

const TrendingFlat = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

// Data
interface Platform {
  id: string;
  name: string;
  rate: number;
  previousRate: number;
  category: 'Bank' | 'App' | 'Crypto';
  color: string;
  trend: 'up' | 'down' | 'flat';
}

const INITIAL_DATA: Platform[] = [
  { id: '1', name: 'Brubank', rate: 287.50, previousRate: 287.50, category: 'Bank', color: 'from-purple-500 to-indigo-500', trend: 'flat' },
  { id: '2', name: 'DolarApp', rate: 285.00, previousRate: 285.00, category: 'App', color: 'from-green-400 to-emerald-600', trend: 'flat' },
  { id: '3', name: 'Belo', rate: 286.20, previousRate: 286.20, category: 'Crypto', color: 'from-blue-400 to-blue-600', trend: 'flat' },
  { id: '4', name: 'Lemon', rate: 284.80, previousRate: 284.80, category: 'Crypto', color: 'from-green-300 to-lime-500', trend: 'flat' },
  { id: '5', name: 'TiendaCrypto', rate: 288.10, previousRate: 288.10, category: 'Crypto', color: 'from-yellow-400 to-orange-500', trend: 'flat' },
  { id: '6', name: 'Astropay', rate: 283.50, previousRate: 283.50, category: 'App', color: 'from-red-400 to-red-600', trend: 'flat' },
];

const UPDATE_INTERVAL = 5000; // 5 seconds

function App() {
  const [data, setData] = useState(INITIAL_DATA);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [progress, setProgress] = useState(0);

  // Simulate real-time updates
  useEffect(() => {
    const updateRates = () => {
      setData(prevData => prevData.map(item => {
        // Random fluctuation
        const fluctuation = (Math.random() - 0.5) * 0.5;
        const newRate = Math.max(0, item.rate + fluctuation);
        const trend = newRate > item.rate ? 'up' : newRate < item.rate ? 'down' : 'flat';

        return {
          ...item,
          previousRate: item.rate,
          rate: newRate,
          trend
        };
      }));
    };

    const interval = setInterval(updateRates, UPDATE_INTERVAL);

    // Progress bar animation
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 0;
        return prev + (100 / (UPDATE_INTERVAL / 100));
      });
    }, 100);

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, []);

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      return sortOrder === 'desc' ? b.rate - a.rate : a.rate - b.rate;
    });
  }, [data, sortOrder]);

  const toggleSort = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-100 p-4 md:p-8 relative overflow-hidden font-sans selection:bg-indigo-500/30">

      {/* Subtle Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0" />

      {/* Ambient Glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none z-0" />

      <div className="max-w-2xl mx-auto relative z-10">
        <header className="mb-8 pt-8 text-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center justify-center p-3 mb-6 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl"
          >
             {/* Logo Placeholder */}
             <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 mr-3">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-white">
                 <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
               </svg>
             </div>
             <div className="text-left">
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                  Pix Rates
                </h1>
                <p className="text-xs text-slate-400 font-medium tracking-wide">
                  COTIZACIÓN EN TIEMPO REAL
                </p>
             </div>
          </motion.div>

          <div className="w-full max-w-xs mx-auto h-1 bg-slate-800 rounded-full overflow-hidden mb-8">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </header>

        <div className="flex justify-between items-center mb-6 px-2">
          <span className="text-sm font-medium text-slate-400">
            {data.length} Plataformas
          </span>
          <button
            onClick={toggleSort}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all text-xs font-semibold text-slate-300 tracking-wide uppercase cursor-pointer"
          >
            {sortOrder === 'desc' ? 'Mejor Precio' : 'Menor Precio'}
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("transition-transform", sortOrder === 'asc' ? "rotate-180" : "")}>
              <path d="M12 20V4"/><path d="m6 9 6-5 6 5"/>
            </svg>
          </button>
        </div>

        <motion.div layout className="space-y-3">
          <AnimatePresence>
            {sortedData.map((item, index) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="group relative"
              >
                <div className={cn(
                  "relative overflow-hidden rounded-2xl transition-all duration-300",
                  "bg-slate-900/40 backdrop-blur-md border border-white/5",
                  "hover:bg-slate-800/60 hover:border-indigo-500/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]",
                  index === 0 && sortOrder === 'desc' ? "ring-1 ring-indigo-500/50 bg-indigo-500/5" : ""
                )}>
                  {/* Rank Badge for #1 */}
                  {index === 0 && sortOrder === 'desc' && (
                    <div className="absolute top-0 right-0">
                      <div className="bg-indigo-500 text-[10px] font-bold text-white px-3 py-1 rounded-bl-xl shadow-lg">
                        RECOMENDADO
                      </div>
                    </div>
                  )}

                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* Rank Number */}
                      <span className={cn(
                        "flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold font-mono transition-colors",
                        index === 0 && sortOrder === 'desc' ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/40" :
                        index === 1 && sortOrder === 'desc' ? "bg-slate-800 text-slate-300" :
                        index === 2 && sortOrder === 'desc' ? "bg-slate-800 text-slate-300" :
                        "bg-transparent text-slate-600"
                      )}>
                        {index + 1}
                      </span>

                      {/* Name & Category */}
                      <div>
                        <h3 className="text-lg font-bold text-slate-100 group-hover:text-white transition-colors flex items-center gap-2">
                          {item.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                           <span className={cn(
                             "w-1.5 h-1.5 rounded-full",
                             item.category === 'Bank' ? "bg-purple-400" :
                             item.category === 'App' ? "bg-emerald-400" : "bg-blue-400"
                           )} />
                           <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                            {item.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Rate */}
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-2">
                         <div className="flex flex-col items-end">
                            <span className="text-2xl font-bold tracking-tight text-white tabular-nums">
                              <span className="text-lg text-slate-500 font-medium mr-0.5">$</span>
                              {item.rate.toFixed(2)}
                            </span>
                         </div>
                      </div>
                      <div className="flex items-center justify-end gap-1 mt-1">
                        {item.trend === 'up' && <TrendingUp />}
                        {item.trend === 'down' && <TrendingDown />}
                        {item.trend === 'flat' && <TrendingFlat />}
                        <span className={cn(
                          "text-xs font-medium tabular-nums",
                          item.trend === 'up' ? "text-emerald-400" :
                          item.trend === 'down' ? "text-rose-400" : "text-slate-500"
                        )}>
                          {Math.abs(item.rate - item.previousRate).toFixed(3)}
                        </span>
                        <span className="text-[10px] text-slate-600 ml-1 font-medium">ARS</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <footer className="mt-12 text-center text-slate-600 text-xs font-medium">
          <p>Los valores se actualizan automáticamente cada 5 segundos.</p>
        </footer>

      </div>
    </div>
  );
}

export default App;
