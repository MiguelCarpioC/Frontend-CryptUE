import React, { useState } from 'react'
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react'
import { motion } from 'motion/react'
import { authService } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../LanguageContext'

interface LoginProps {
  onSwitchToSignup: () => void
  onSuccess: () => void
}

export default function Login({ onSwitchToSignup, onSuccess }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { t, language } = useLanguage()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      const user = await authService.login(email, password)
      login(user)
      onSuccess()
    } catch (err) {
      setError(language === 'es' ? 'Credenciales inválidas' : 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const labels = language === 'es' 
    ? { email: 'Correo Electrónico', password: 'Contraseña', submit: 'INICIAR SESIÓN', noAccount: '¿No tienes cuenta?', signup: 'Regístrate' }
    : { email: 'Email Address', password: 'Password', submit: 'SIGN IN', noAccount: "Don't have an account?", signup: 'Sign Up' }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-surface-dim border border-slate-800 rounded-4xl p-10 shadow-2xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-white tracking-tight uppercase italic mb-2">
              CryptUE
            </h1>
            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">
              {language === 'es' ? 'Inicia sesión para continuar' : 'Sign in to continue'}
            </p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <AlertCircle size={16} />
              <span className="text-sm font-bold">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                {labels.email}
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white px-12 py-4 rounded-2xl font-bold focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                  placeholder={labels.email}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                {labels.password}
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white px-12 py-4 rounded-2xl font-bold focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                  placeholder={labels.password}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {labels.submit}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm font-bold">
              {labels.noAccount}{' '}
              <button 
                onClick={onSwitchToSignup}
                className="text-indigo-400 hover:text-white transition-colors"
              >
                {labels.signup}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </main>
  )
}