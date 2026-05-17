/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Settings, 
  Lock, 
  Palette, 
  Wallet, 
  History, 
  LogOut,
  Camera,
  Mail,
  Globe,
  FileText,
  LockKeyhole,
  ShieldCheck,
  ChevronRight,
  Brush,
  Sun,
  Moon,
  Monitor,
  Check,
  Save,
  X
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useTheme } from '../ThemeContext';
import { useState, useEffect } from 'react';
import { userService } from '../services/api';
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
    transition: {
      type: 'spring',
      stiffness: 100
    }
  }
};

const accentColors: { value: string, name: string }[] = [
  { value: '#a33852', name: 'Burgundy' },
  { value: '#1a237e', name: 'Navy' },
  { value: '#004d40', name: 'Emerald' },
  { value: '#bf9b30', name: 'Gold' },
  { value: '#4a148c', name: 'Purple' },
  { value: '#263238', name: 'Slate' },
  { value: '#6366f1', name: 'Indigo' }
];

const countries = [
  { code: 'ES', name: 'España' },
  { code: 'MX', name: 'México' },
  { code: 'CO', name: 'Colombia' },
  { code: 'CL', name: 'Chile' },
  { code: 'AR', name: 'Argentina' },
  { code: 'US', name: 'Estados Unidos' }
];

const currencies = [
  { code: 'EUR', name: 'EUR - Euro' },
  { code: 'USD', name: 'USD - Dólar' },
  { code: 'MXN', name: 'MXN - Peso Mexicano' },
  { code: 'COP', name: 'COP - Peso Colombiano' },
  { code: 'CLP', name: 'CLP - Peso Chileno' }
];

const languages = [
  { code: 'es', name: 'Español (ES)' },
  { code: 'en', name: 'English (US)' }
];

export default function EditProfile({ onBack }: { onBack: () => void }) {
  const { t, language, setLanguage } = useLanguage();
  const { user } = useAuth();
  const { accentColor, setAccentColor, isDark, setIsDark } = useTheme();
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    country: 'ES',
    bio: '',
    currency: 'EUR',
    language: 'es'
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || user.username || '',
        email: user.email || '',
        country: user.country || 'ES',
        bio: user.bio || '',
        currency: user.currency || 'EUR',
        language: 'es'
      });
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await userService.updateProfile({
        name: formData.name,
        country: formData.country,
        bio: formData.bio,
        currency: formData.currency
      } as any);
      
      if (formData.language !== language) {
        setLanguage(formData.language as 'es' | 'en');
      }
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-4xl mx-auto space-y-8"
      >
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">{t.editProfile.title}</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">{t.editProfile.subtitle}</p>
          </div>
          <button 
            onClick={onBack}
            className="p-3 rounded-2xl bg-slate-800 text-slate-400 hover:text-white transition-all hover:bg-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Personal Info Section */}
        <motion.section 
          variants={itemVariants}
          className="bg-surface-dim border border-slate-800 rounded-4xl p-8 shadow-2xl relative overflow-hidden"
        >
          <div className="flex items-center gap-4 mb-8 border-b border-slate-800 pb-6">
            <div className="p-3 bg-secondary/10 rounded-2xl text-secondary">
              <User size={24} />
            </div>
            <h3 className="text-xl font-black text-white tracking-tight uppercase italic">{t.editProfile.personalInfo}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Avatar Section */}
            <div className="md:col-span-4 flex flex-col items-center gap-4">
              <div className="relative group">
                <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-secondary shadow-2xl transition-transform duration-500 group-hover:scale-105">
                  <img 
                    alt="Current user" 
                    className="w-full h-full object-cover" 
                    src={user?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200"} 
                  />
                </div>
                <button className="absolute bottom-2 right-2 bg-secondary text-white p-3 rounded-2xl shadow-xl hover:scale-110 transition-all hover:rotate-12 border-2 border-surface-dim">
                  <Camera size={20} />
                </button>
              </div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.editProfile.photoTip}</span>
            </div>

            {/* Form Fields */}
            <div className="md:col-span-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.editProfile.fullName}</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-secondary transition-colors" size={18} />
                  <input 
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-6 py-4 text-sm font-black text-white focus:ring-2 focus:ring-secondary focus:border-secondary transition-all outline-none" 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder={language === 'es' ? 'Tu nombre' : 'Your name'}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.editProfile.email}</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-secondary transition-colors" size={18} />
                  <input 
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-6 py-4 text-sm font-black text-white focus:ring-2 focus:ring-secondary focus:border-secondary transition-all outline-none" 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder={language === 'es' ? 'tu@email.com' : 'your@email.com'}
                    disabled
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.editProfile.country}</label>
                <div className="relative group">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-secondary transition-colors" size={18} />
                  <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-6 py-4 text-sm font-black text-white focus:ring-2 focus:ring-secondary focus:border-secondary transition-all outline-none appearance-none"
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                  >
                    {countries.map(c => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.editProfile.bio}</label>
                <div className="relative group">
                  <FileText className="absolute left-4 top-5 text-slate-500 group-focus-within:text-secondary transition-colors" size={18} />
                  <textarea 
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-6 py-4 text-sm font-black text-white focus:ring-2 focus:ring-secondary focus:border-secondary transition-all outline-none" 
                    rows={1}
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    placeholder={language === 'es' ? 'Cuéntanos sobre ti...' : 'Tell us about yourself...'}
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Preferences & Security Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Preferences */}
          <motion.section 
            variants={itemVariants}
            className="bg-surface-dim border border-slate-800 rounded-4xl p-8 shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-6 border-b border-slate-800 pb-4">
              <div className="p-2 bg-secondary/10 rounded-xl text-secondary">
                <Settings size={20} />
              </div>
              <h3 className="text-lg font-black text-white tracking-tight uppercase italic">{t.editProfile.preferences}</h3>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.editProfile.language}</label>
                <select 
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-6 py-3.5 text-xs font-black text-white focus:ring-2 focus:ring-secondary outline-none appearance-none"
                  value={formData.language}
                  onChange={(e) => handleInputChange('language', e.target.value)}
                >
                  {languages.map(l => (
                    <option key={l.code} value={l.code}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.editProfile.currency}</label>
                <select 
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-6 py-3.5 text-xs font-black text-white focus:ring-2 focus:ring-secondary outline-none appearance-none"
                  value={formData.currency}
                  onChange={(e) => handleInputChange('currency', e.target.value)}
                >
                  {currencies.map(c => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.section>

          {/* Security */}
          <motion.section 
            variants={itemVariants}
            className="bg-surface-dim border border-slate-800 rounded-4xl p-8 shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-6 border-b border-slate-800 pb-4">
              <div className="p-2 bg-secondary/10 rounded-xl text-secondary">
                <LockKeyhole size={20} />
              </div>
              <h3 className="text-lg font-black text-white tracking-tight uppercase italic">{t.editProfile.security}</h3>
            </div>

            <div className="space-y-4">
              <button className="w-full group flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-800 transition-all">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-secondary/10 transition-colors">
                    <History size={16} className="text-slate-500 group-hover:text-secondary" />
                  </div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{t.editProfile.changePassword}</span>
                </div>
                <ChevronRight size={16} className="text-slate-500" />
              </button>

              <div className="flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-emerald-500/10 rounded-lg">
                    <ShieldCheck size={16} className="text-emerald-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{t.editProfile.twoFactor}</span>
                    <span className="text-[8px] font-black text-emerald-500 uppercase">{t.editProfile.active}</span>
                  </div>
                </div>
                <div className="w-12 h-7 bg-secondary rounded-full p-1 cursor-pointer">
                  <div className="w-5 h-5 bg-white rounded-full ml-auto shadow-sm" />
                </div>
              </div>
            </div>
          </motion.section>
        </div>

        {/* Interface Customization Section */}
        <motion.section 
          variants={itemVariants}
          className="bg-surface-dim border-t-4 border-secondary rounded-4xl p-8 shadow-2xl"
        >
          <div className="flex items-center gap-4 mb-8 border-b border-slate-800 pb-6">
            <div className="p-3 bg-secondary/10 rounded-2xl text-secondary">
              <Brush size={24} />
            </div>
            <h3 className="text-xl font-black text-white tracking-tight uppercase italic">{t.editProfile.interface}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* View Mode Selector */}
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">{t.editProfile.viewMode}</p>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'light', icon: Sun, label: t.editProfile.light, active: !isDark },
                  { id: 'dark', icon: Moon, label: t.editProfile.dark, active: isDark },
                  { id: 'system', icon: Monitor, label: t.editProfile.system, active: false }
                ].map((mode) => (
                  <button 
                    key={mode.id}
                    onClick={() => mode.id !== 'system' && setIsDark(mode.id === 'dark')}
                    className={`flex flex-col items-center gap-3 p-4 rounded-2xl transition-all duration-300 border ${
                      mode.active 
                        ? 'bg-secondary/10 border-secondary shadow-xl shadow-secondary/5' 
                        : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    <mode.icon size={20} className={mode.active ? 'text-secondary' : 'text-slate-500'} />
                    <span className={`text-[10px] font-black uppercase tracking-widest ${mode.active ? 'text-white' : 'text-slate-500'}`}>
                      {mode.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Accent Color Picker */}
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">{t.editProfile.accentColor}</p>
              <div className="flex flex-wrap gap-4">
                {accentColors.map((color) => (
                  <button 
                    key={color.value}
                    onClick={() => setAccentColor(color.value)}
                    className="group relative flex items-center justify-center"
                  >
                    <div 
                      className={`w-10 h-10 rounded-full shadow-2xl transition-all duration-300 transform group-hover:scale-110 group-active:scale-95 border-2 ${
                        accentColor === color.value ? 'border-white ring-4 ring-white/10' : 'border-black/20'
                      }`}
                      style={{ backgroundColor: color.value }}
                    />
                    <AnimatePresence>
                      {accentColor === color.value && (
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute pointer-events-none"
                        >
                          <Check size={16} className="text-white" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Action Buttons */}
        <motion.div 
          variants={itemVariants}
          className="flex items-center justify-end gap-6 pt-4"
        >
          <button 
            onClick={onBack}
            className="px-8 py-4 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-white transition-colors"
          >
            {t.editProfile.cancel}
          </button>
          <button 
            onClick={handleSave}
            disabled={loading}
            className="px-10 py-4 bg-secondary text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-secondary/30 hover:opacity-90 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save size={16} />
                {t.editProfile.save}
              </>
            )}
          </button>
        </motion.div>
      </motion.div>

      {/* Success Notification */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ y: 50, opacity: 0, x: '-50%' }}
            animate={{ y: 0, opacity: 1, x: '-50%' }}
            exit={{ y: 50, opacity: 0, x: '-50%' }}
            className="fixed bottom-12 left-1/2 bg-white text-slate-900 px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-4 z-[100] border border-slate-200"
          >
            <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white">
              <Check size={16} />
            </div>
            <span className="text-xs font-black uppercase tracking-widest italic">{t.editProfile.success}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}