/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutDashboard, LineChart, GraduationCap, HelpCircle, Trophy, User, Gamepad2, LogOut } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';

interface SidebarProps {
  currentView: string;
  setView: (view: any) => void;
}

export default function Sidebar({ currentView, setView }: SidebarProps) {
  const { t } = useLanguage();
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: t.sidebar.dashboard },
    { id: 'market', icon: LineChart, label: t.sidebar.marketAnalysis },
    { id: 'academy', icon: GraduationCap, label: t.sidebar.academy },
    { id: 'help', icon: HelpCircle, label: t.sidebar.help },
  ] as const;

  const getLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      beginner: 'Básico',
      intermediate: 'Intermedio',
      advanced: 'Avanzado'
    }
    return labels[level] || level
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-surface border-r border-slate-800 flex flex-col pt-8 z-50">
      <div className="px-6 mb-10 flex items-center gap-3 group cursor-pointer" onClick={() => setView('dashboard')}>
        <div className="w-12 h-12 flex items-center justify-center group-hover:scale-105 transition-all duration-300 relative">
           <img src="/assets/logo_cryptue.png" alt="CryptUE Logo" className="w-full h-full object-contain" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white uppercase italic leading-none">CryptUE</h1>
          <p className="text-[8px] text-cyan-400 font-bold uppercase tracking-[0.2em] mt-0.5">
            INVERSIÓN DIGITAL SEGURA
          </p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item, index) => {
          const isActive = currentView === item.id;
          return (
            <motion.button
              key={index}
              onClick={() => setView(item.id as any)}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'bg-secondary text-white shadow-xl shadow-secondary/20 active:scale-95'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <item.icon size={20} className={isActive ? 'text-white' : ''} />
              <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto space-y-4">
        <motion.button
          onClick={() => setView('playground')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`w-full flex flex-col items-center justify-center p-4 rounded-2xl transition-all duration-300 border ${
            currentView === 'playground'
              ? 'bg-secondary border-secondary shadow-xl shadow-secondary/20 text-white'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <div className={`mb-2 ${currentView === 'playground' ? 'text-white' : 'text-secondary'}`}>
            <Gamepad2 size={24} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">{t.playground.sidebar}</span>
        </motion.button>

        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
          <p className="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-tight">
            {t.sidebar.currentLevel}
          </p>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-bold text-white">{user?.level ? getLevelLabel(user.level) : t.sidebar.intermediate}</span>
            <Trophy size={14} className="text-secondary fill-secondary" />
          </div>
          <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: user?.level === 'beginner' ? '33%' : user?.level === 'intermediate' ? '66%' : '100%' }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="bg-secondary h-full rounded-full"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <motion.button
            onClick={() => setView('profile')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 flex items-center justify-center gap-2 p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <User size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Perfil</span>
          </motion.button>
          
          <motion.button
            onClick={logout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-center p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
            title="Cerrar sesión"
          >
            <LogOut size={18} />
          </motion.button>
        </div>
      </div>
    </aside>
  );
}