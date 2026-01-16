import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utils
function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// Data
interface Platform {
  id: string;
  name: string;
  rate: number;
  category: 'Bank' | 'App' | 'Crypto';
  color: string;
}

const INITIAL_DATA: Platform[] = [
  { id: '1', name: 'Brubank', rate: 287.50, category: 'Bank', color: 'from-purple-500 to-indigo-500' },
  { id: '2', name: 'DolarApp', rate: 285.00, category: 'App', color: 'from-green-400 to-emerald-600' },
  { id: '3', name: 'Belo', rate: 286.20, category: 'Crypto', color: 'from-blue-400 to-blue-600' },
  { id: '4', name: 'Lemon', rate: 284.80, category: 'Crypto', color: 'from-green-300 to-lime-500' },
  { id: '5', name: 'TiendaCrypto', rate: 288.10, category: 'Crypto', color: 'from-yellow-400 to-orange-500' },
  { id: '6', name: 'Astropay', rate: 283.50, category: 'App', color: 'from-red-400 to-red-600' },
];

function App() {
  const [data, setData] = useState(INITIAL_DATA);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prevData => prevData.map(item => {
        // Random fluctuation between -0.50 and +0.50
        const fluctuation = (Math.random() - 0.5);
        return {
          ...item,
          rate: Math.max(0, item.rate + fluctuation)
        };
      }));
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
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
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 relative overflow-hidden font-sans selection:bg-cyan-500/30">

      {/* Ambient Background Effects */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px] mix-blend-screen animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-[100px] mix-blend-screen animate-pulse delay-700" />
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        <header className="mb-12 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-4"
          >
            Pix Rates
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-lg"
          >
            Monitorea el valor del Real en tiempo real
          </motion.p>
        </header>

        <div className="flex justify-end mb-6">
          <button
            onClick={toggleSort}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 transition-colors backdrop-blur-sm text-sm font-medium cursor-pointer"
          >
            <span>Orden: {sortOrder === 'desc' ? 'Mayor a Menor' : 'Menor a Mayor'}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("transition-transform", sortOrder === 'asc' ? "rotate-180" : "")}>
              <path d="M12 20V4"/><path d="m6 9 6-5 6 5"/>
            </svg>
          </button>
        </div>

        <motion.div layout className="grid gap-4">
          <AnimatePresence>
            {sortedData.map((item, index) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="group relative"
              >
                <div className={cn(
                  "relative overflow-hidden rounded-2xl p-0.5",
                  "bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800",
                  "transition-all duration-300 shadow-lg hover:shadow-cyan-500/10"
                )}>
                   {/* Glow Effect on Hover */}
                  <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r", item.color, "blur-xl")} />

                  <div className="relative bg-slate-900/90 backdrop-blur-xl rounded-2xl p-5 flex items-center justify-between h-full border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-full text-lg font-bold shadow-inner",
                        index === 0 && sortOrder === 'desc' ? "bg-gradient-to-br from-yellow-300 to-amber-500 text-amber-950" :
                        index === 1 && sortOrder === 'desc' ? "bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900" :
                        index === 2 && sortOrder === 'desc' ? "bg-gradient-to-br from-orange-300 to-orange-400 text-orange-950" :
                        "bg-slate-800 text-slate-400"
                      )}>
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-cyan-100 transition-colors">
                          {item.name}
                        </h3>
                        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider bg-slate-800 px-2 py-0.5 rounded-full">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-3xl font-mono font-bold tracking-tighter text-white">
                        <span className="text-lg text-slate-500 mr-1">$</span>
                        {item.rate.toFixed(2)}
                      </div>
                      <div className="text-xs text-slate-500">ARS / BRL</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

export default App;
