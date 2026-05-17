import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import React, { useEffect } from 'react'
import { LanguageProvider, useLanguage } from './LanguageContext'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import MarketAnalysis from './components/MarketAnalysis'
import Academy from './components/Academy'
import HelpCenter from './components/HelpCenter'
import Profile from './components/Profile'
import Playground from './components/Playground'
import EditProfile from './components/EditProfile'
import Login from './components/Login'
import Signup from './components/Signup'
import { ThemeProvider } from './ThemeContext'
import { useAuth } from './hooks/useAuth'
import { useState } from 'react'

function ProtectedRoute({ children, roles }: { children: React.ReactNode, roles?: string[] }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  
  if (!user) return <Navigate to="/login" />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />
  
  return <>{children}</>
}

function AppLayout({ view, setView }: { view: string, setView: (v: string) => void }) {
  return (
    <div className="min-h-screen bg-surface selection:bg-secondary selection:text-white transition-colors duration-300">
      <Sidebar currentView={view as any} setView={setView as any} />
      <Header setView={setView as any} />
      {view === 'dashboard' && <Dashboard />}
      {view === 'market' && <MarketAnalysis />}
      {view === 'academy' && <Academy />}
      {view === 'help' && <HelpCenter />}
      {view === 'profile' && <Profile onEdit={() => setView('editProfile')} />}
      {view === 'playground' && <Playground />}
      {view === 'editProfile' && <EditProfile onBack={() => setView('profile')} />}
    </div>
  )
}

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const navigate = useNavigate()
  
  const handleSuccess = () => {
    navigate('/dashboard')
  }
  
  return isLogin ? (
    <Login onSwitchToSignup={() => setIsLogin(false)} onSuccess={handleSuccess} />
  ) : (
    <Signup onSwitchToLogin={() => setIsLogin(true)} onSuccess={handleSuccess} />
  )
}

function MainApp() {
  const [view, setView] = useState<'dashboard' | 'market' | 'academy' | 'help' | 'profile' | 'playground' | 'editProfile'>('dashboard')
  
  useEffect(() => {
    const handleNavigate = (e: CustomEvent) => {
      const targetView = e.detail
      if (targetView && ['dashboard', 'market', 'academy', 'help', 'profile', 'playground', 'editProfile'].includes(targetView)) {
        setView(targetView as any)
      }
    }
    
    window.addEventListener('navigate', handleNavigate as EventListener)
    return () => window.removeEventListener('navigate', handleNavigate as EventListener)
  }, [])
  
  return <AppLayout view={view} setView={setView} />
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/signup" element={<AuthPage />} />
            <Route 
              path="/*" 
              element={
                <ProtectedRoute>
                  <MainApp />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  )
}