/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  User, 
  MapPin, 
  Calendar, 
  CheckCircle, 
  BookOpen, 
  BarChart2, 
  Trophy, 
  DollarSign, 
  Star, 
  ShieldCheck, 
  Lock, 
  Bitcoin, 
  Building2, 
  CircleDot, 
  ArrowRight, 
  ArrowUp, 
  ArrowDown, 
  PieChart, 
  Lightbulb 
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { userService } from '../services/api';
import { User as UserType } from '../types';
import { useAuth } from '../hooks/useAuth';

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
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 }
  }
};

interface Achievement {
  id: string;
  title: string;
  icon: string;
  earned: boolean;
}

interface InvestmentHistory {
  id: string;
  asset: string;
  symbol: string;
  date: string;
  amount: number;
  return_percent: number;
}

export default function Profile({ onEdit }: { onEdit: () => void }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserType | null>(null);
  const [learningProgress, setLearningProgress] = useState({
    courses_completed: 0,
    total_courses: 0,
    tests_passed: 0,
    total_tests: 0,
    study_hours: 0,
    current_course: null as any
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [investmentHistory, setInvestmentHistory] = useState<InvestmentHistory[]>([]);
  const [portfolioSummary, setPortfolioSummary] = useState({ total_gain: 0, percentile: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [profileData, progressData, achievementsData] = await Promise.all([
        userService.getProfile(),
        userService.getLearningProgress().catch(() => ({
          courses_completed: 12,
          total_courses: 16,
          tests_passed: 3,
          total_tests: 4,
          study_hours: 42,
          current_course: null
        })),
        userService.getAchievements().catch(() => [
          { id: '1', title: language === 'es' ? 'Primeras Ganancias' : 'First Earnings', icon: 'DollarSign', earned: true },
          { id: '2', title: language === 'es' ? 'Estrella' : 'Star Student', icon: 'Star', earned: true },
          { id: '3', title: language === 'es' ? 'Maestro del Riesgo' : 'Risk Master', icon: 'ShieldCheck', earned: true },
          { id: '4', title: language === 'es' ? 'Inversionista Pro' : 'Pro Investor', icon: 'Lock', earned: false }
        ])
      ]);

      setUserData(profileData as any);
      setLearningProgress(progressData);
      setAchievements(achievementsData);
      setPortfolioSummary({ total_gain: 1420.50, percentile: 75 });
      
      setInvestmentHistory([
        { id: '1', asset: 'Bitcoin', symbol: 'BTC', date: '12 Mar 2024', amount: 2500, return_percent: 12.4 },
        { id: '2', asset: 'Ethereum', symbol: 'ETH', date: '08 Mar 2024', amount: 1200, return_percent: -2.1 },
        { id: '3', asset: 'Apple Inc.', symbol: 'AAPL', date: '01 Mar 2024', amount: 5000, return_percent: 4.8 },
        { id: '4', asset: 'Solana', symbol: 'SOL', date: '25 Feb 2024', amount: 800, return_percent: 21.5 }
      ])
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      beginner: language === 'es' ? 'Básico' : 'Beginner',
      intermediate: language === 'es' ? 'Intermedio' : 'Intermediate',
      advanced: language === 'es' ? 'Avanzado' : 'Advanced',
      Intermedio: language === 'es' ? 'Intermedio' : 'Intermediate'
    }
    return labels[level] || level
  }

  const getAchievementIcon = (icon: string) => {
    const icons: Record<string, any> = {
      DollarSign,
      Star,
      ShieldCheck,
      Lock
    }
    return icons[icon] || Star
  }

  return (
    <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-7xl mx-auto space-y-12 pb-20"
      >
        {/* Header Profile Section */}
        <motion.section 
          variants={itemVariants}
          className="bg-surface-dim border border-slate-800 rounded-4xl p-10 shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full -mr-20 -mt-20"></div>
          <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-slate-800 shadow-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
                <img 
                  alt={userData?.name || "Usuario"} 
                  className="w-full h-full object-cover" 
                  src={userData?.avatar || user?.avatar || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200"} 
                />
              </div>
              <div className="absolute bottom-1 right-1 bg-indigo-600 text-white p-1.5 rounded-full border-4 border-surface-dim shadow-lg">
                <CheckCircle size={14} fill="currentColor" className="text-white" />
              </div>
            </div>
            <div className="text-center md:text-left flex-1">
              <h1 className="text-4xl font-black text-white tracking-tight uppercase italic">
                {userData?.name || user?.name || user?.username || 'Usuario'}
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-3">
                <span className="bg-indigo-600/10 text-indigo-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 border border-indigo-500/20">
                  <BarChart2 size={12} />
                  {user?.level ? getLevelLabel(user.level) : userData?.level || t.profile.level}
                </span>
                <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                  <MapPin size={12} className="text-slate-500" />
                  {userData?.location || user?.country || 'Madrid, España'}
                </span>
                <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar size={12} className="text-slate-500" />
                  {language === 'es' ? `Miembro desde: ${userData?.memberSince || 'Oct 2023'}` : `Member since: ${userData?.memberSince || 'Oct 2023'}`}
                </span>
              </div>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={onEdit}
                className="border border-slate-700 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95"
              >
                {t.profile.editProfile}
              </button>
              <button className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-95">
                {t.profile.shareProgress}
              </button>
            </div>
          </div>
        </motion.section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Achievements and Formation */}
          <div className="lg:col-span-4 flex flex-col gap-12">
            {/* Training Progress Card */}
            <motion.div variants={itemVariants} className="bg-surface-dim border border-slate-800 rounded-4xl p-8 shadow-xl border-t-4 border-t-indigo-600">
              <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3 uppercase tracking-tight">
                <BookOpen className="text-indigo-400" size={24} />
                {t.profile.trainingSummary}
              </h3>
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-end mb-3">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{t.profile.coursesCompleted}</span>
                    <span className="text-2xl font-black text-indigo-400">{learningProgress.courses_completed}/{learningProgress.total_courses}</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-indigo-600 to-indigo-400 h-full rounded-full shadow-[0_0_10px_rgba(79,70,229,0.4)]" 
                      style={{ width: `${(learningProgress.courses_completed / learningProgress.total_courses) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">{t.profile.testsPassed}</span>
                    <span className="text-xl font-black text-white">{learningProgress.tests_passed}/{learningProgress.total_tests}</span>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">{t.profile.studyHours}</span>
                    <span className="text-xl font-black text-white">{learningProgress.study_hours}h</span>
                  </div>
                </div>
                {learningProgress.current_course && (
                <div className="pt-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{t.profile.continueLearning}</h4>
                  <div 
                    className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-600/5 border border-indigo-500/30 hover:bg-indigo-600/10 transition-colors cursor-pointer group"
                    onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }))}
                  >
                    <div className="w-12 h-12 bg-indigo-600/20 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                      <BarChart2 size={20} />
                    </div>
                    <div>
                      <p className="font-black text-xs text-white uppercase tracking-tight">{learningProgress.current_course.title}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">{t.profile.nextLesson}</p>
                    </div>
                  </div>
                </div>
                )}
              </div>
            </motion.div>

            {/* Achievements Card */}
            <motion.div variants={itemVariants} className="bg-surface-dim border border-slate-800 rounded-4xl p-8 shadow-xl border-t-4 border-t-indigo-600">
              <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3 uppercase tracking-tight">
                <Trophy className="text-indigo-400" size={24} />
                {t.profile.achievements}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {achievements.map((achievement) => {
                  const IconComponent = getAchievementIcon(achievement.icon)
                  return (
                    <div 
                      key={achievement.id}
                      className={`flex flex-col items-center text-center p-4 bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-indigo-500/30 transition-all group ${!achievement.earned ? 'opacity-40 grayscale' : ''}`}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-6 transition-transform ${achievement.earned ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-800 text-slate-500'}`}>
                        <IconComponent size={20} />
                      </div>
                      <p className="text-[10px] font-black text-white uppercase tracking-tight leading-tight">{achievement.title}</p>
                    </div>
                  )
                })}
              </div>
              <button className="w-full mt-8 text-indigo-400 font-black text-[10px] uppercase tracking-[0.2em] hover:text-white transition-colors">
                {t.profile.viewAllAchievements} ({achievements.length})
              </button>
            </motion.div>
          </div>

          {/* Right Column: Simulated Investment History */}
          <div className="lg:col-span-8 flex flex-col gap-12">
            {/* Investment History Table Container */}
            <motion.div variants={itemVariants} className="bg-surface-dim border border-slate-800 rounded-4xl shadow-xl overflow-hidden flex flex-col">
              <div className="p-8 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h3 className="text-2xl font-black text-white tracking-tight uppercase italic">{t.profile.historyTitle}</h3>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">{t.profile.historyDesc}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="bg-slate-800 text-slate-400 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">{t.profile.thisMonth}</button>
                  <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">{t.profile.allTime}</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-900/50">
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{language === 'es' ? 'Activo' : 'Asset'}</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{language === 'es' ? 'Fecha' : 'Date'}</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">{language === 'es' ? 'Monto' : 'Amount'}</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">{language === 'es' ? 'Rendimiento' : 'Return'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {investmentHistory.map((item) => (
                      <tr key={item.id} className="hover:bg-indigo-600/5 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform shadow-lg shadow-amber-500/10">
                              <Bitcoin size={20} />
                            </div>
                            <div>
                              <p className="font-black text-sm text-white uppercase tracking-tight">{item.asset}</p>
                              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{item.symbol}/USDT</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">{item.date}</td>
                        <td className="px-8 py-6 text-sm font-black text-white text-right">${item.amount.toLocaleString()}</td>
                        <td className="px-8 py-6 text-right">
                          <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest border ${
                            item.return_percent >= 0 
                              ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' 
                              : 'text-rose-400 bg-rose-400/10 border-rose-400/20'
                          }`}>
                            {item.return_percent >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                            {item.return_percent >= 0 ? '+' : ''}{item.return_percent}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-8 bg-slate-900/30 border-t border-slate-800 text-center">
                <button className="text-indigo-400 font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2 mx-auto hover:gap-4 transition-all group">
                  {t.profile.viewFullHistory}
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>

            {/* Insight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <motion.div variants={itemVariants} className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-8 rounded-4xl shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                  <PieChart className="text-indigo-200 mb-6 group-hover:scale-110 transition-transform" size={32} />
                  <h4 className="text-2xl font-black mb-2 tracking-tight uppercase italic">{t.profile.portfolioSummary}</h4>
                  <p className="text-indigo-100 text-sm font-bold uppercase tracking-widest opacity-80 mb-8">
                    {language === 'es' 
                      ? `Tu rendimiento promedio este mes ha superado al ${portfolioSummary.percentile}% de los estudiantes.`
                      : `Your average performance this month has surpassed ${portfolioSummary.percentile}% of students.`}
                  </p>
                  <div className="text-4xl font-black text-white tracking-tight">+${portfolioSummary.total_gain.toFixed(2)}</div>
                </div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
              </motion.div>

              <motion.div variants={itemVariants} className="bg-surface-dim border border-slate-800 p-8 rounded-4xl shadow-xl flex flex-col justify-between relative overflow-hidden group">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <Lightbulb className="text-amber-400 group-hover:scale-110 transition-transform" size={32} />
                    <span className="bg-indigo-600/10 text-indigo-400 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.3em] border border-indigo-500/20">{language === 'es' ? 'Sugerencia AI' : 'AI Suggestion'}</span>
                  </div>
                  <h4 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">{t.profile.diversification}</h4>
                  <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-2 leading-relaxed">
                    {language === 'es' 
                      ? 'Tu exposición a Cripto es del 65%. Considera explorar ETFs.'
                      : 'Your Crypto exposure is 65%. Consider exploring ETFs.'}
                  </p>
                </div>
                <button 
                  className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all mt-8 self-start active:scale-95"
                  onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'market' }))}
                >
                  {t.profile.exploreETFs}
                </button>
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}