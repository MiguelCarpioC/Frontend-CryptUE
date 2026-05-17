/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrainCircuit, BookOpen, ArrowRight, TrendingUp, TrendingDown, Plus, X, Bell, Wallet, Gamepad2, BarChart2 } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import Chart from './Chart';
import { useState, useEffect } from 'react';
import { assetService, academyService, userService, blogService } from '../services/api';
import { Asset, Course } from '../types';
import { useAuth } from '../hooks/useAuth';

interface QuickAction {
  id: string;
  icon: typeof Plus;
  label: string;
  action: () => void;
}

export default function Dashboard() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [featuredCourse, setFeaturedCourse] = useState<Course | null>(null);
  const [portfolio, setPortfolio] = useState({ total_balance: 0, daily_change: 0, daily_change_percent: 0 });
  const [learningProgress, setLearningProgress] = useState({ courses_completed: 0, total_courses: 0, current_course: null as any });
  const [featuredArticle, setFeaturedArticle] = useState<any>(null);
  const [timeframe, setTimeframe] = useState('1M');
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [assetFilter, setAssetFilter] = useState<'all' | 'gainers' | 'losers'>('all');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchData = async () => {
    try {
      const [topAssets, portfolioData] = await Promise.all([
        assetService.getTopAssets(),
        userService.getPortfolio().catch(() => ({ total_balance: 54209.12, daily_change: 1245.50, daily_change_percent: 2.35, assets: [] }))
      ]);
      
      setAssets(topAssets);
      setPortfolio(portfolioData);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);
      try {
        const [topAssets, courses, portfolioData, progress, article] = await Promise.all([
          assetService.getTopAssets(),
          academyService.getCourses(),
          userService.getPortfolio().catch(() => ({ total_balance: 54209.12, daily_change: 1245.50, daily_change_percent: 2.35, assets: [] })),
          userService.getLearningProgress().catch(() => ({ courses_completed: 12, total_courses: 16, tests_passed: 3, total_tests: 4, study_hours: 42, current_course: null })),
          academyService.getFeaturedArticle().catch(() => null)
        ]);
        
        setAssets(topAssets);
        setPortfolio(portfolioData);
        setLearningProgress(progress);
        setFeaturedArticle(article);
        setLastUpdate(new Date());
        
        const inProgress = courses.find((c: any) => c.progress > 0 && c.progress < 100);
        const current = progress.current_course || inProgress || courses[0];
        if (current) {
          setFeaturedCourse({
            id: current.id,
            title: current.title,
            level: current.level,
            modules: current.modules,
            progress: current.progress,
            imageUrl: current.imageUrl,
            color: current.color
          } as any);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    initData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const filteredAssets = [...assets].sort((a, b) => {
    if (assetFilter === 'gainers') return b.change24h - a.change24h;
    if (assetFilter === 'losers') return a.change24h - b.change24h;
    return 0;
  });

  const quickActions: QuickAction[] = [
    { id: 'playground', icon: Gamepad2, label: language === 'es' ? 'Ir a Playground' : 'Go to Playground', action: () => window.dispatchEvent(new CustomEvent('navigate', { detail: 'playground' })) },
    { id: 'academy', icon: BookOpen, label: language === 'es' ? 'Continuar Curso' : 'Continue Course', action: () => window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' })) },
    { id: 'trade', icon: BarChart2, label: language === 'es' ? 'Operar' : 'Trade', action: () => window.dispatchEvent(new CustomEvent('navigate', { detail: 'market' })) },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto space-y-8"
      >
        {/* Welcome Section */}
        <section className="flex justify-between items-end">
          <div>
            <motion.h2 variants={itemVariants} className="text-4xl font-extrabold text-primary tracking-tight">
              {t.dashboard.welcome.replace('Mario', user?.name?.split(' ')[0] || user?.username || 'Usuario')}
            </motion.h2>
            <motion.p variants={itemVariants} className="text-on-surface-variant font-medium mt-1">
              {t.dashboard.summary.replace('{percent}', `+${portfolio.daily_change_percent.toFixed(1)}%`)}
            </motion.p>
          </div>
          <motion.div variants={itemVariants}>
            <span className="px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold border border-secondary/20">
              {user?.level === 'beginner' ? t.dashboard.level : user?.level === 'intermediate' ? 'Intermedio' : 'Avanzado'}
            </span>
          </motion.div>
        </section>

        {/* Bento Grid */}
        <div className="grid grid-cols-12 gap-8">
          {/* Main Chart Card */}
          <motion.div
            variants={itemVariants}
            className="col-span-12 lg:col-span-8 bg-surface-dim border border-slate-800 p-8 rounded-4xl shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl opacity-20" />
            
            <div className="flex justify-between items-start mb-10 relative z-10">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">
                  {t.dashboard.balance}
                </h3>
                <p className="text-5xl font-black text-white tracking-tight">
                  ${portfolio.total_balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </p>
                <div className="flex items-center gap-2 mt-4">
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${portfolio.daily_change_percent >= 0 ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
                    {portfolio.daily_change_percent >= 0 ? '+' : ''}{portfolio.daily_change_percent.toFixed(1)}% anual
                  </span>
                </div>
              </div>
              <div className="flex gap-2 bg-slate-900 overflow-hidden p-1 rounded-xl border border-slate-800">
                {['1D', '1S', '1M', '1Y'].map((p) => (
                  <button 
                    key={p}
                    onClick={() => setTimeframe(p)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${timeframe === p ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-4">
                <span className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  {language === 'es' ? 'Actualizado' : 'Updated'}: {lastUpdate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            </div>
            <Chart timeframe={timeframe} />
          </motion.div>

          {/* Prediction / Staking Card */}
          <motion.div
            variants={itemVariants}
            className="col-span-12 lg:col-span-4 bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-4xl p-8 relative overflow-hidden flex flex-col group cursor-pointer shadow-2xl"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }))}
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl" />
            <div className="relative z-10 flex flex-col h-full uppercase tracking-tighter">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <BrainCircuit size={20} />
                </div>
                <h3 className="text-xs font-bold tracking-[0.1em]">{t.dashboard.prediction.title}</h3>
              </div>
              <h4 className="text-3xl font-black mb-6 leading-tight">
                {featuredArticle?.title?.substring(0, 30) || t.dashboard.prediction.subtitle}
              </h4>
              <p className="text-indigo-100 text-sm mb-10 leading-relaxed font-medium">
                {featuredArticle?.desc?.substring(0, 100) || t.dashboard.prediction.desc}
              </p>
              
              <div className="mt-auto space-y-4">
                <div className="flex items-center gap-4">
                  <button 
                    className="flex-1 bg-white text-indigo-600 py-3 rounded-2xl font-bold text-sm shadow-sm hover:bg-slate-50 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }));
                    }}
                  >
                    {language === 'es' ? 'Participar' : 'Join'}
                  </button>
                  <button 
                    className="flex-1 bg-indigo-500/30 text-white border border-indigo-400/30 py-3 rounded-2xl font-bold text-sm hover:bg-indigo-500/40 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }));
                    }}
                  >
                    {language === 'es' ? 'Detalles' : 'Details'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Assets Section */}
          <div className="col-span-12 lg:col-span-7 space-y-4">
            <div className="flex justify-between items-center px-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                {t.dashboard.assets.title}
              </h3>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setAssetFilter('all')}
                  className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg transition-all ${assetFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white bg-slate-800'}`}
                >
                  {language === 'es' ? 'Todos' : 'All'}
                </button>
                <button 
                  onClick={() => setAssetFilter('gainers')}
                  className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg transition-all ${assetFilter === 'gainers' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-white bg-slate-800'}`}
                >
                  ↑ {language === 'es' ? 'Ganadores' : 'Gainers'}
                </button>
                <button 
                  onClick={() => setAssetFilter('losers')}
                  className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg transition-all ${assetFilter === 'losers' ? 'bg-rose-600 text-white' : 'text-slate-500 hover:text-white bg-slate-800'}`}
                >
                  ↓ {language === 'es' ? 'Perdedores' : 'Losers'}
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {filteredAssets.map((asset, idx) => (
                <motion.div
                  key={asset.id}
                  variants={itemVariants}
                  whileHover={{ x: 4, backgroundColor: '#1c222d' }}
                  className="bg-surface-dim border border-slate-800 rounded-3xl p-5 flex items-center justify-between transition-all cursor-pointer"
                  onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'playground' }))}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${asset.color?.replace('text-', 'bg-') || 'bg-indigo-500/20'} ${asset.color || 'text-indigo-400'} rounded-xl flex items-center justify-center text-2xl font-bold`}>
                      {asset.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-white tracking-tight">{asset.name}</h4>
                      <p className="text-[10px] font-bold text-slate-500 uppercase">{asset.symbol}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-8">
                    <div>
                      <p className="font-bold text-white">${asset.price.toLocaleString()}</p>
                      <p className={`text-xs font-bold ${asset.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
                      </p>
                    </div>
                    <button 
                      className="bg-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.dispatchEvent(new CustomEvent('navigate', { detail: 'playground' }));
                      }}
                    >
                      {t.dashboard.assets.operate}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Learning / Stats Column */}
          <div className="col-span-12 lg:col-span-5 space-y-8">
             <div className="grid grid-cols-2 gap-6">
                <div className="bg-fuchsia-600/10 border border-fuchsia-500/20 p-6 rounded-4xl flex flex-col justify-between group hover:bg-fuchsia-600/20 transition-all cursor-pointer"
                    onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'playground' }))}>
                    <div className="w-10 h-10 bg-fuchsia-500 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg shadow-fuchsia-500/20">⚡</div>
                    <div>
                        <p className="text-fuchsia-300 text-xs font-bold uppercase tracking-wider mb-1">{language === 'es' ? 'Staking Activo' : 'Active Staking'}</p>
                        <p className="text-2xl font-black text-white">8.4% APY</p>
                    </div>
                </div>
                <div className="bg-emerald-600/10 border border-emerald-500/20 p-6 rounded-4xl flex flex-col justify-between group hover:bg-emerald-600/20 transition-all cursor-pointer">
                    <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg shadow-emerald-500/20">🛡️</div>
                    <div>
                        <p className="text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">{language === 'es' ? 'Seguridad' : 'Security'}</p>
                        <p className="text-2xl font-black text-white">2FA {language === 'es' ? 'Activo' : 'Active'}</p>
                    </div>
                </div>
             </div>

            <motion.div variants={itemVariants} className="bg-surface-dim border border-slate-800 rounded-4xl p-8 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-indigo-500/10 transition-all" />
             
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-indigo-600/20 rounded-2xl border border-indigo-500/20">
                  <BookOpen className="text-indigo-400" size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg tracking-tight">{featuredCourse?.title || t.dashboard.learning.course}</h4>
                  <p className="text-xs font-bold text-slate-500 uppercase">
                    {featuredCourse ? `${language === 'es' ? 'Nivel' : 'Level'}: ${featuredCourse.level}` : t.dashboard.learning.meta}
                  </p>
                </div>
              </div>
              
              <div className="space-y-3 mb-10">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-indigo-400">
                  <span>{t.dashboard.learning.progress}</span>
                  <span>{featuredCourse?.progress || 0}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${featuredCourse?.progress || 0}%` }}
                    transition={{ duration: 1.5, delay: 0.5 }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full shadow-lg shadow-indigo-500/40"
                  />
                </div>
              </div>

              <button 
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20"
                onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }))}
              >
                {t.dashboard.learning.continue}
              </button>
            </motion.div>

            {/* News Insight Card */}
            {featuredArticle && (
            <motion.div 
              variants={itemVariants} 
              className="bg-surface-dim border border-slate-800 rounded-4xl overflow-hidden shadow-sm flex flex-col group cursor-pointer"
              onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'market' }))}
            >
              <div className="h-40 relative overflow-hidden">
                <img 
                  src={featuredArticle.imageUrl || "https://images.unsplash.com/photo-1611974717483-9b257106644f?q=80&w=800&auto=format&fit=crop"}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
                <span className="absolute bottom-4 left-4 bg-indigo-600 text-white text-[9px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest shadow-lg">
                  {featuredArticle.label || t.dashboard.news.tag}
                </span>
              </div>
              <div className="p-6">
                <h4 className="font-bold text-white mb-2 line-clamp-1 group-hover:text-indigo-400 transition-colors">
                  {featuredArticle.title}
                </h4>
                <p className="text-xs font-medium text-slate-400 line-clamp-2 leading-relaxed">
                  {featuredArticle.desc}
                </p>
              </div>
            </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Floating Action Button with Quick Actions */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowQuickActions(!showQuickActions)}
        className="fixed bottom-10 right-10 w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-600/40 z-50 transition-colors border border-indigo-400 group"
      >
        {showQuickActions ? <X size={32} className="group-hover:scale-110 transition-transform" /> : <Plus size={32} className="group-hover:scale-110 transition-transform" />}
      </motion.button>

      {/* Quick Actions Menu */}
      <AnimatePresence>
        {showQuickActions && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-28 right-10 bg-surface-dim border border-slate-800 rounded-3xl p-4 shadow-2xl z-40 space-y-3"
          >
            {quickActions.map((action) => (
              <button
                key={action.id}
                onClick={() => {
                  action.action();
                  setShowQuickActions(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3 bg-slate-800 hover:bg-indigo-600 text-white rounded-2xl transition-all"
              >
                <action.icon size={20} />
                <span className="text-xs font-bold uppercase tracking-widest">{action.label}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}