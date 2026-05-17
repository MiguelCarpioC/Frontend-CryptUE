/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, BookOpen, ArrowRight, TrendingUp, Calculator, Book, ExternalLink, HelpCircle, Send, CheckCircle } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { motion } from 'motion/react';
import React, { useState, useEffect } from 'react';
import { helpService } from '../services/api';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

interface GlossaryTerm {
  term: string;
  definition: string;
}

interface Tutorial {
  id: string;
  title: string;
  description: string;
  level: string;
}

export default function HelpCenter() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [glossary, setGlossary] = useState<GlossaryTerm[]>([]);
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactLoading, setContactLoading] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    loadGlossary(selectedLetter);
  }, [selectedLetter]);

  const loadGlossary = async (letter: string) => {
    try {
      const data = await helpService.getGlossary(letter);
      setGlossary(data);
    } catch (error) {
      console.error('Error loading glossary:', error);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactLoading(true);
    
    try {
      await helpService.sendContactMessage(contactForm);
      setContactSuccess(true);
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setContactSuccess(false), 3000);
    } catch (error) {
      console.error('Error sending contact message:', error);
    } finally {
      setContactLoading(false);
    }
  };

  const letters = ['A-D', 'E-H', 'I-L', 'M-P', 'Q-Z'];

  return (
    <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto space-y-12"
      >
        {/* Header Section */}
        <section className="flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <motion.h1 variants={itemVariants} className="text-5xl font-black text-white tracking-tight leading-tight">
              {t.help.title}
            </motion.h1>
            <motion.p variants={itemVariants} className="text-slate-400 text-lg font-medium mt-6 max-w-xl">
              {t.help.subtitle}
            </motion.p>
            
            {/* Search Bar */}
            <motion.div variants={itemVariants} className="mt-8">
              <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.help.placeholder}
                  className="w-full bg-surface-dim border border-slate-800 text-white pl-12 pr-4 py-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
            </motion.div>
          </div>
          <motion.div variants={itemVariants} className="flex-1 w-full">
            <div className="relative h-64 rounded-4xl overflow-hidden shadow-2xl group">
              <img 
                src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1000&auto=format&fit=crop" 
                alt="Education" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent flex items-end p-8">
                 <p className="text-white text-xl font-bold italic tracking-tight">
                   {language === 'es' ? '"La inversión en conocimiento paga el mejor interés."' : '"Investment in knowledge pays the best interest."'}
                 </p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Interactive Tutorials (Bento Grid) */}
        <section>
          <div className="flex items-center gap-3 mb-10 border-b border-white/5 pb-6">
            <BookOpen className="text-indigo-400" size={28} />
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">{t.help.howToStart}</h2>
          </div>
          
          <div className="grid grid-cols-12 gap-8">
            {/* Large Feature Card */}
            <motion.div 
              variants={itemVariants}
              className="col-span-12 md:col-span-8 bg-surface-dim border border-slate-800 rounded-4xl p-10 shadow-xl relative overflow-hidden group hover:border-indigo-500/30 transition-all border-t-4 border-t-indigo-600 cursor-pointer"
              onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }))}
            >
              <div className="relative z-10">
                <span className="bg-indigo-600/10 text-indigo-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 inline-block">{t.help.beginnerLevel}</span>
                <h3 className="text-3xl font-black text-white mb-4 tracking-tight">
                  {language === 'es' ? 'Guía Maestra: Tu Primera Cartera' : 'Master Guide: Your First Portfolio'}
                </h3>
                <p className="text-slate-400 text-sm mb-8 max-w-lg leading-relaxed font-medium">
                  {language === 'es' 
                    ? 'Un recorrido interactivo de 15 minutos para entender la diversificación, el riesgo y el interés compuesto.'
                    : 'A 15-minute interactive tour to understand diversification, risk, and compound interest.'}
                </p>
                <button className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 group-hover:gap-4 transition-all shadow-xl shadow-indigo-600/20">
                  {t.help.startTutorial}
                  <ArrowRight size={16} />
                </button>
              </div>
              <div className="absolute -bottom-10 -right-10 text-indigo-500/5 group-hover:scale-110 transition-transform duration-700">
                <TrendingUp size={240} />
              </div>
            </motion.div>

            {/* Side Cards */}
            <div className="col-span-12 md:col-span-4 space-y-8">
               {[
                 { icon: TrendingUp, title: language === 'es' ? 'Perfil de Riesgo' : 'Risk Profile', desc: language === 'es' 
                   ? 'Descubre qué tipo de inversor eres mediante nuestro test psicológico de 5 preguntas.' 
                   : 'Discover what type of investor you are with our 5-question psychological test.', 
                   action: language === 'es' ? 'Hacer Test' : 'Take Test' },
                 { icon: Calculator, title: language === 'es' ? 'Calculadora de Metas' : 'Goals Calculator', desc: language === 'es'
                   ? 'Proyecta cuánto necesitas ahorrar mensualmente para alcanzar tu libertad financiera.'
                   : 'Project how much you need to save monthly to achieve financial freedom.',
                   action: language === 'es' ? 'Calcular' : 'Calculate' }
               ].map((card, i) => (
                 <motion.div 
                   key={i}
                   variants={itemVariants}
                   className="bg-surface-dim border border-slate-800 rounded-4xl p-8 shadow-lg hover:border-indigo-500/20 transition-all border-t-4 border-t-indigo-400/50"
                 >
                     <div className="flex items-center gap-4 mb-4">
                       <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10">
                         <card.icon size={24} />
                       </div>
                       <h4 className="text-lg font-bold text-white tracking-tight">{card.title}</h4>
                     </div>
                     <p className="text-slate-500 text-xs font-medium leading-relaxed mb-6">{card.desc}</p>
                     <button className="text-indigo-400 font-black text-[10px] uppercase tracking-widest flex items-center gap-1 hover:text-indigo-300 transition-colors">
                       {card.action} <ArrowRight size={12} />
                     </button>
                 </motion.div>
               ))}
            </div>
          </div>
        </section>

        {/* Glossary and Contact */}
        <div className="grid grid-cols-12 gap-12">
          {/* Glossary */}
          <section className="col-span-12 lg:col-span-7">
            <div className="flex items-center gap-3 mb-10">
              <Book className="text-indigo-400" size={28} />
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">{t.help.glossary}</h2>
            </div>
            
            <div className="bg-surface-dim border border-slate-800 rounded-4xl overflow-hidden shadow-2xl">
               <div className="p-6 bg-slate-900/50 border-b border-white/5 flex gap-2 overflow-x-auto no-scrollbar">
                  {letters.map((range, i) => (
                    <button 
                      key={range} 
                      onClick={() => setSelectedLetter(range.split('-')[0])}
                      className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        selectedLetter === range.split('-')[0] ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-500 hover:text-white'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
               </div>
               
               <div className="divide-y divide-white/5">
                  {glossary.map((item, i) => (
                    <div key={i} className="p-8 hover:bg-white/2 bg-transparent transition-colors group cursor-pointer">
                       <div className="flex justify-between items-center mb-3">
                         <h5 className="text-lg font-bold text-indigo-400 tracking-tight">{item.term}</h5>
                         <ExternalLink size={16} className="text-slate-700 group-hover:text-indigo-400 transition-colors" />
                       </div>
                       <p className="text-slate-400 text-sm font-medium leading-relaxed">{item.definition}</p>
                    </div>
                  ))}
               </div>
               <div className="p-6 bg-slate-900/30 text-center">
                  <button className="text-indigo-400 font-extrabold text-[10px] uppercase tracking-widest hover:text-indigo-300 transition-colors">
                    {t.help.viewFullGlossary}
                  </button>
               </div>
            </div>
          </section>

          {/* Contact Form */}
          <section className="col-span-12 lg:col-span-5">
            <div className="flex items-center gap-3 mb-10">
              <HelpCircle className="text-indigo-400" size={28} />
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">{t.help.contact}</h2>
            </div>
            
            <div className="bg-surface-dim border border-slate-800 rounded-4xl p-10 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600" />
               <p className="text-slate-400 text-sm font-medium mb-8 leading-relaxed">
                  {t.help.expertSupport}
               </p>
               
               {contactSuccess && (
                 <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
                   <CheckCircle className="text-emerald-400" size={20} />
                   <span className="text-xs font-bold text-emerald-400">
                     {language === 'es' ? 'Mensaje enviado correctamente' : 'Message sent successfully'}
                   </span>
                 </div>
               )}
               
               <form className="space-y-6" onSubmit={handleContactSubmit}>
                 <div>
                   <label className="block text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">{t.help.nameLabel}</label>
                   <input 
                     className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700" 
                     placeholder={language === 'es' ? 'Ej: Julián García' : 'Ex: John Doe'}
                     value={contactForm.name}
                     onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                     required
                   />
                 </div>
                 <div>
                   <label className="block text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">{t.help.emailLabel}</label>
                   <input 
                     type="email"
                     className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700" 
                     placeholder={language === 'es' ? 'julian@ejemplo.com' : 'john@example.com'}
                     value={contactForm.email}
                     onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                     required
                   />
                 </div>
                 <div>
                   <label className="block text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">{t.help.messageLabel}</label>
                   <textarea 
                     className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700 min-h-[120px]" 
                     placeholder={language === 'es' ? 'Escribe aquí tu consulta...' : 'Write your question here...'}
                     value={contactForm.message}
                     onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                     required
                   />
                 </div>
                 <button 
                   type="submit"
                   disabled={contactLoading}
                   className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                 >
                   {contactLoading ? (
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   ) : (
                     <>
                       {t.help.sendMessage}
                       <Send size={16} />
                     </>
                   )}
                 </button>
               </form>
            </div>
          </section>
        </div>

        {/* Footer CTA */}
        <section className="bg-indigo-600 rounded-4xl p-12 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-12 relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl opacity-20" />
           <div className="flex-1 relative z-10">
              <h3 className="text-4xl font-black mb-4 tracking-tight">{t.help.readyToDiversify}</h3>
              <p className="text-indigo-100 text-lg font-medium opacity-80">
                {language === 'es' 
                  ? 'Únete a más de 50,000 estudiantes que ya gestionan su futuro financiero con nosotros.'
                  : 'Join more than 50,000 students who already manage their financial future with us.'}
              </p>
           </div>
           <div className="flex gap-12 relative z-10">
              <div className="text-center px-8 border-r border-white/20">
                <p className="text-5xl font-black mb-2">120+</p>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-200">{t.help.statsTutorials}</p>
              </div>
              <div className="text-center px-8">
                <p className="text-5xl font-black mb-2">24/7</p>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-200">{t.help.statsSupport}</p>
              </div>
           </div>
        </section>
      </motion.div>
    </main>
  );
}