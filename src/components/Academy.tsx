/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GraduationCap, ArrowRight, Calendar, CheckCircle, BookOpen, Sparkles, Play } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { academyService, academyServiceNew } from '../services/api';
import { Course as OldCourse } from '../types';
import { useAuth } from '../hooks/useAuth';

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

interface Webinar {
  id: string;
  title: string;
  date: string;
  time: string;
  link: string;
}

export default function Academy() {
  const { t, language } = useLanguage();
  const [courses, setCourses] = useState<OldCourse[]>([]);
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [currentCourse, setCurrentCourse] = useState<any>(null);
  const [userProgress, setUserProgress] = useState({ courses_completed: 0, total_courses: 16, progress: 65 });
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [coursesData, webinarsData, progressData] = await Promise.all([
        academyService.getCourses(),
        academyService.getWebinars().catch(() => []),
        { courses_completed: 12, total_courses: 16, current_course: null }
      ]);

      setCourses(coursesData);
      setWebinars(webinarsData.length > 0 ? webinarsData : [
        { id: '1', title: 'Gestión de Riesgo en Criptoactivos', date: 'Mañana', time: '18:00', link: '#' }
      ]);
      
      if (progressData.current_course) {
        setCurrentCourse(progressData.current_course)
      } else {
        const inProgress = coursesData.find((c: any) => c.progress > 0 && c.progress < 100);
        setCurrentCourse(inProgress || null);
      }
      
      setUserProgress({
        courses_completed: progressData.courses_completed,
        total_courses: progressData.total_courses,
        progress: Math.round((progressData.courses_completed / progressData.total_courses) * 100)
      });
    } catch (error) {
      console.error('Error loading academy data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const availableCourses = courses.filter(course => {
    if (!user || user.role === 'admin') return true
    const roleHierarchy = ['novice', 'enthusiast', 'expert']
    const userRoleIndex = roleHierarchy.indexOf(user.role)
    const courseRoleIndex = roleHierarchy.indexOf(course.level === 'beginner' ? 'novice' : course.level === 'intermediate' ? 'enthusiast' : 'expert')
    return userRoleIndex >= courseRoleIndex
  })

  const getLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      'Aficionado': language === 'es' ? 'Aficionado' : 'Enthusiast',
      'Frecuente': language === 'es' ? 'Frecuente' : 'Frequent',
      'Experto': language === 'es' ? 'Experto' : 'Expert',
      'beginner': language === 'es' ? 'Básico' : 'Beginner',
      'intermediate': language === 'es' ? 'Intermedio' : 'Intermediate',
      'advanced': language === 'es' ? 'Avanzado' : 'Advanced'
    }
    return labels[level] || level
  }

  return (
    <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto space-y-12"
      >
        {/* Page Header */}
        <div className="flex justify-between items-end">
          <div>
            <motion.h1 variants={itemVariants} className="text-4xl font-black text-white tracking-tight uppercase">{t.academy.title}</motion.h1>
            <motion.p variants={itemVariants} className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-2">
              {t.academy.subtitle}
            </motion.p>
          </div>
        </div>

        {/* Hero Section */}
        <section className="grid grid-cols-12 gap-8">
          <motion.div 
            variants={itemVariants}
            className="col-span-12 lg:col-span-8 h-[400px] rounded-4xl overflow-hidden relative group shadow-2xl cursor-pointer"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }))}
          >
            <img 
              src="https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=1200&auto=format&fit=crop" 
              alt="Crypto Education" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-indigo-950 via-slate-900/40 to-transparent flex flex-col justify-end p-10">
              <span className="bg-indigo-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase w-fit mb-4 tracking-widest shadow-lg">{t.academy.featured}</span>
              <h2 className="text-white text-3xl font-black mb-3 tracking-tight">{language === 'es' ? 'Fundamentos de Inversión en Mercados Emergentes' : 'Investment Fundamentals in Emerging Markets'}</h2>
              <p className="text-slate-200 text-sm max-w-xl mb-8 leading-relaxed font-medium">
                {language === 'es' ? 'Domina las bases estratégicas para navegar las economías en crecimiento.' : 'Master strategic foundations to navigate growing economies.'}
              </p>
              <button className="bg-white text-indigo-600 px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-slate-50 transition-all w-fit shadow-xl">
                {language === 'es' ? 'Comenzar ahora' : 'Start now'}
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="col-span-12 lg:col-span-4 flex flex-col gap-8">
            <div className="bg-surface-dim border border-slate-800 p-8 rounded-4xl flex-1 flex flex-col justify-between shadow-xl">
              <div>
                <h3 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">{t.academy.progress}</h3>
                <h4 className="text-white font-bold text-lg leading-tight mb-2">{currentCourse?.title || language === 'es' ? 'Continúa tu aprendizaje' : 'Continue learning'}</h4>
                <p className="text-slate-500 text-xs font-medium">
                  {currentCourse ? `${language === 'es' ? 'Nivel' : 'Level'}: ${getLevelLabel(currentCourse.level)}` : language === 'es' ? 'Selecciona un curso para comenzar' : 'Select a course to start'}
                </p>
              </div>
              <div className="space-y-3 mt-8">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-indigo-400">
                  <span>{userProgress.courses_completed}/{userProgress.total_courses} {language === 'es' ? 'Cursos' : 'Courses'}</span>
                  <span>{userProgress.progress}%</span>
                </div>
                <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden p-0.5">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full shadow-lg" style={{ width: `${userProgress.progress}%` }}></div>
                </div>
              </div>
            </div>

            {webinars[0] && (
            <div className="bg-gradient-to-br from-fuchsia-600 to-violet-700 p-8 rounded-4xl text-white flex-1 relative overflow-hidden shadow-2xl cursor-pointer">
              <Sparkles className="absolute -right-4 -bottom-4 text-white/20" size={120} />
              <h3 className="text-fuchsia-200 text-[10px] font-black uppercase tracking-[0.2em] mb-4">{t.academy.webinar}</h3>
              <p className="text-white text-xl font-black mb-2">{webinars[0].title}</p>
              <div className="mt-6 flex items-center gap-2 bg-black/20 w-fit px-3 py-1.5 rounded-lg border border-white/10">
                <Calendar size={14} className="text-fuchsia-200" />
                <span className="text-[10px] font-bold uppercase tracking-widest">{webinars[0].date}, {webinars[0].time}</span>
              </div>
            </div>
            )}
          </motion.div>
        </section>

        {/* Courses Section */}
        <section>
          <div className="flex items-center justify-between mb-10 border-b border-white/5 pb-6">
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">{t.academy.levelsTitle}</h2>
            <button className="text-xs font-black text-indigo-400 uppercase tracking-widest hover:text-white transition-colors">{t.academy.viewAll}</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {availableCourses.map((course) => (
              <motion.div 
                key={course.id}
                variants={itemVariants}
                whileHover={{ y: -8 }}
                className="group bg-surface-dim border border-slate-800 rounded-4xl overflow-hidden shadow-xl transition-all cursor-pointer"
                onClick={() => console.log('Open course:', course.id)}
              >
                <div className="h-48 overflow-hidden relative">
                  <img src={course.imageUrl} alt={course.level} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-60" />
                  <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm p-2 rounded-full group-hover:scale-110 transition-transform">
                    <Play size={16} className="text-white" />
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex justify-between items-center mb-4">
                    <span className={`${course.color || 'bg-indigo-500'} text-white text-[9px] font-black px-2.5 py-1 rounded uppercase tracking-widest`}>{getLevelLabel(course.level as string)}</span>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{course.modules} {language === 'es' ? 'Módulos' : 'Modules'}</span>
                  </div>
                  <h3 className="text-white text-lg font-bold leading-tight mb-3 group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{course.title}</h3>
                  <div className="flex items-center justify-between mt-4">
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 rounded-full" 
                        style={{ width: `${course.progress || 0}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 ml-3">{course.progress || 0}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Resources Footer */}
        <section className="grid grid-cols-12 gap-8">
           <div className="col-span-12 lg:col-span-4 bg-indigo-600 p-8 rounded-4xl text-white shadow-2xl relative overflow-hidden group cursor-pointer">
              <CheckCircle className="absolute -right-4 -bottom-4 text-white/10" size={100} />
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-indigo-200">{t.academy.teamTips}</h4>
              <p className="text-lg font-medium italic mb-8 leading-relaxed">
                {language === 'es' 
                  ? '"En tiempos de volatilidad, la mejor inversión es tu propia educación."'
                  : '"In times of volatility, the best investment is your own education."'}
              </p>
              <button 
                className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-slate-50 transition-all"
                onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'help' }))}
              >
                {t.academy.exploreLibrary}
              </button>
           </div>
           
           <div className="col-span-12 lg:col-span-8 bg-surface-dim border border-slate-800 p-8 rounded-4xl shadow-xl flex items-center justify-between">
              <div>
                 <h4 className="text-white text-xl font-bold mb-2">{t.academy.popularTopics}</h4>
                 <div className="flex flex-wrap gap-2 mt-4">
                    {['#Bitcoin', '#ETFs', '#Inflación', '#PlanRetiro', '#PsicologíaTrading'].map(tag => (
                      <span 
                        key={tag} 
                        className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all cursor-pointer"
                      >
                        {tag}
                      </span>
                    ))}
                 </div>
              </div>
              <div className="hidden md:flex flex-col items-center gap-2 p-6 bg-slate-900 rounded-3xl border border-white/5">
                 <BookOpen className="text-indigo-400" size={32} />
                 <span className="text-[10px] font-black text-white uppercase tracking-widest">{language === 'es' ? 'Recursos PDF' : 'PDF Resources'}</span>
              </div>
           </div>
        </section>
      </motion.div>
    </main>
  );
}