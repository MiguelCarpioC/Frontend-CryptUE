import type { User } from '../types/user';
import type { Course } from '../types/course';
import { User as OldUser, Asset, Article, Course as OldCourse, Notification, Position } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    throw new Error(error.message || 'API request failed');
  }
  return response.json();
}

function getAuthHeaders() {
  const token = localStorage.getItem('cryptue_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export const authService = {
  login: async (email: string, password: string) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await handleResponse<{ user: User; token: string }>(res)
    localStorage.setItem('cryptue_token', data.token)
    return data.user
  },
  
  signup: async (username: string, email: string, password: string) => {
    const res = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    })
    const data = await handleResponse<{ user: User; token: string }>(res)
    localStorage.setItem('cryptue_token', data.token)
    return data.user
  },

  logout: async () => {
    localStorage.removeItem('cryptue_token')
    localStorage.removeItem('cryptue_user')
  },

  getCurrentUser: async (): Promise<User> => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<User>(res)
  }
};

export const userService = {
  getProfile: async (): Promise<OldUser> => {
    const res = await fetch(`${API_BASE_URL}/users/me`, {
      headers: { ...getAuthHeaders() }
    })
    const user = await handleResponse<any>(res)
    return {
      id: String(user.id),
      name: user.name || user.username,
      email: user.email,
      location: user.country || 'No especificado',
      memberSince: new Date(user.created_at).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' }),
      level: user.level || 'Intermedio',
      bio: user.bio || '',
      avatar: user.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200',
      country: user.country,
      currency: user.currency || 'EUR'
    }
  },
  
  updateProfile: async (userData: Partial<OldUser>): Promise<OldUser> => {
    const res = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(userData)
    })
    return handleResponse<OldUser>(res)
  },

  getPortfolio: async () => {
    const res = await fetch(`${API_BASE_URL}/users/me/portfolio`, {
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any>(res).catch(() => ({
      total_balance: 54209.12,
      daily_change: 1245.50,
      daily_change_percent: 2.35,
      assets: []
    }))
  },

  getLearningProgress: async () => {
    const res = await fetch(`${API_BASE_URL}/users/me/progress`, {
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any>(res).catch(() => ({
      courses_completed: 12,
      total_courses: 16,
      tests_passed: 3,
      total_tests: 4,
      study_hours: 42,
      current_course: null
    }))
  },

  getAchievements: async () => {
    const res = await fetch(`${API_BASE_URL}/users/me/achievements`, {
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any[]>(res).catch(() => [])
  }
};

export const marketService = {
  getPortfolioHistory: async (timeframe: string = '1M') => {
    const res = await fetch(`${API_BASE_URL}/market/portfolio-history?timeframe=${timeframe}`, {
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any[]>(res).catch(() => [])
  },
  
  getCryptos: async () => {
    const res = await fetch(`${API_BASE_URL}/cryptocurrencies`)
    return handleResponse<any[]>(res).catch(() => [])
  },
  
  getCryptoDetail: async (symbol: string) => {
    const res = await fetch(`${API_BASE_URL}/cryptocurrencies/${symbol}`)
    return handleResponse<any>(res)
  },
  
  getCryptoHistory: async (symbol: string, timeframe: string = '1D') => {
    const res = await fetch(`${API_BASE_URL}/cryptocurrencies/${symbol}/history?timeframe=${timeframe}`)
    return handleResponse<any[]>(res).catch(() => [])
  },
  
  getStocks: async () => {
    const res = await fetch(`${API_BASE_URL}/stocks`)
    return handleResponse<any[]>(res).catch(() => [])
  },
  
  getMarketStats: async () => {
    const res = await fetch(`${API_BASE_URL}/market/stats`)
    return handleResponse<any>(res).catch(() => ({
      volume: '1.2B',
      dominance: '52.8%',
      high_24h: '44,120',
      low_24h: '42,800'
    }))
  },
  
  getMarketSentiment: async () => {
    const res = await fetch(`${API_BASE_URL}/market/sentiment`)
    return handleResponse<{ value: number; label: string }>(res).catch(() => ({ value: 78, label: 'ExtremeGreed' }))
  },
  
  getRealtime: async () => {
    const res = await fetch(`${API_BASE_URL}/market/realtime`)
    return handleResponse<any>(res).catch(() => ({ cryptocurrencies: [], stocks: [] }))
  }
};

export const assetService = {
  getTopAssets: async (): Promise<Asset[]> => {
    const res = await fetch(`${API_BASE_URL}/assets/top`)
    const assets = await handleResponse<any[]>(res).catch(() => [])
    return assets.length > 0 ? assets : [
      { id: '1', name: 'Bitcoin', symbol: 'BTC', price: 63421, change24h: 2.4, color: 'text-emerald-400', icon: '₿' },
      { id: '2', name: 'Ethereum', symbol: 'ETH', price: 3412, change24h: 1.8, color: 'text-emerald-400', icon: 'Ξ' }
    ]
  }
};

export const academyService = {
  getCourses: async (): Promise<OldCourse[]> => {
    const res = await fetch(`${API_BASE_URL}/courses`)
    const courses = await handleResponse<any[]>(res).catch(() => [])
    if (courses.length > 0) {
      return courses.map(c => ({
        id: String(c.id),
        title: c.title,
        level: c.level,
        modules: c.modules?.length || 0,
        progress: c.progress || 0,
        imageUrl: c.image_url || c.imageUrl || 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?q=80&w=400',
        color: c.color || 'bg-indigo-500',
        description: c.description
      }))
    }
    return [
      { id: '1', title: 'Primeros pasos: El Ahorro vs Inversión', level: 'Aficionado', modules: 8, progress: 0, imageUrl: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?q=80&w=400', color: 'bg-indigo-500' },
      { id: '2', title: 'Diversificación: Más allá de las Acciones', level: 'Frecuente', modules: 12, progress: 65, imageUrl: 'https://images.unsplash.com/photo-1611974717483-9b257106644f?q=80&w=400', color: 'bg-violet-500' },
      { id: '3', title: 'Derivados y Estrategias de Cobertura', level: 'Experto', modules: 15, progress: 10, imageUrl: 'https://images.unsplash.com/photo-1633156189779-2143ca3ee113?q=80&w=400', color: 'bg-emerald-500' }
    ]
  },
  
  getFeaturedArticle: async (): Promise<Article> => {
    const res = await fetch(`${API_BASE_URL}/articles/featured`)
    return handleResponse<Article>(res).catch(() => ({
      id: 'f1',
      title: 'Fundamentos de Inversión en Mercados Emergentes',
      desc: 'Domina las bases estratégicas para navegar las economías en crecimiento este 2024 con análisis profundo.',
      label: 'Destacado',
      category: 'featured'
    }))
  },

  getCourseDetail: async (id: string) => {
    const res = await fetch(`${API_BASE_URL}/courses/${id}`)
    return handleResponse<any>(res)
  },

  enrollCourse: async (courseId: string) => {
    const res = await fetch(`${API_BASE_URL}/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any>(res)
  },

  completeLesson: async (courseId: string, lessonId: string) => {
    const res = await fetch(`${API_BASE_URL}/courses/${courseId}/lessons/${lessonId}/complete`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any>(res)
  },

  getWebinars: async () => {
    const res = await fetch(`${API_BASE_URL}/webinars`)
    return handleResponse<any[]>(res).catch(() => [])
  }
};

export const blogService = {
  getBlogs: async () => {
    const res = await fetch(`${API_BASE_URL}/blogs`)
    return handleResponse<any[]>(res).catch(() => [])
  },
  
  getBlogDetail: async (id: string) => {
    const res = await fetch(`${API_BASE_URL}/blogs/${id}`)
    return handleResponse<any>(res)
  },

  getPredictions: async () => {
    const res = await fetch(`${API_BASE_URL}/predictions`)
    return handleResponse<any[]>(res).catch(() => [])
  },

  getPredictionDetail: async (id: string) => {
    const res = await fetch(`${API_BASE_URL}/predictions/${id}`)
    return handleResponse<any>(res).catch(() => null)
  },

  getPredictionComments: async (id: string) => {
    const res = await fetch(`${API_BASE_URL}/predictions/${id}/comments`)
    return handleResponse<any[]>(res).catch(() => [])
  },

  addPredictionComment: async (id: string, text: string) => {
    const res = await fetch(`${API_BASE_URL}/predictions/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ text })
    })
    return handleResponse<any>(res)
  },

  addPredictionReaction: async (id: string, type: 'like' | 'fire' | 'bullish') => {
    const res = await fetch(`${API_BASE_URL}/predictions/${id}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ type })
    })
    return handleResponse<any>(res)
  },

  sharePrediction: async (id: string) => {
    const res = await fetch(`${API_BASE_URL}/predictions/${id}/share`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any>(res).catch(() => null)
  }
};

export const notificationService = {
  getNotifications: async (): Promise<Notification[]> => {
    const res = await fetch(`${API_BASE_URL}/notifications`, {
      headers: { ...getAuthHeaders() }
    })
    const notifications = await handleResponse<any[]>(res).catch(() => [])
    if (notifications.length > 0) {
      return notifications.map(n => ({
        id: String(n.id),
        title: n.title,
        message: n.message,
        time: n.time || 'Ahora',
        read: n.read || false
      }))
    }
    return [
      { id: '1', title: '¡Bono de simulación!', message: 'Has recibido 5,000 CRYPT Coins para tu playground.', time: 'Hace 2 min', read: false },
      { id: '2', title: 'Nueva lección', message: 'La lección \'Psicología del Trading\' ya está disponible.', time: 'Hace 1 hora', read: false },
      { id: '3', title: 'Alerta de mercado', message: 'Bitcoin ha superado la resistencia de los $64,000.', time: 'Hace 3 horas', read: false }
    ]
  },
  
  markAsRead: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    })
    handleResponse(res).catch(console.error)
  },

  markAllAsRead: async (): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/notifications/read-all`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    })
    handleResponse(res).catch(console.error)
  }
};

export const playgroundService = {
  getBalance: async () => {
    const res = await fetch(`${API_BASE_URL}/playground/balance`, {
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<{ balance: number; daily_change: number }>(res).catch(() => ({
      balance: 50000,
      daily_change: 12.4
    }))
  },
  
  getPositions: async (): Promise<Position[]> => {
    const res = await fetch(`${API_BASE_URL}/playground/positions`, {
      headers: { ...getAuthHeaders() }
    })
    const positions = await handleResponse<any[]>(res).catch(() => [])
    if (positions.length > 0) {
      return positions.map(p => ({
        id: String(p.id),
        asset: p.asset || p.symbol,
        symbol: p.symbol,
        type: p.type,
        size: p.size,
        entryPrice: p.entry_price,
        actualPrice: p.current_price || p.actualPrice,
        pnl: p.pnl,
        pnlPercent: p.pnl_percent
      }))
    }
    return [
      { id: '1', asset: 'Bitcoin', symbol: 'BTC', type: 'long' as const, size: 0.5, entryPrice: 62000, actualPrice: 63421, pnl: 710.5, pnlPercent: 2.29 },
      { id: '2', asset: 'Ethereum', symbol: 'ETH', type: 'short' as const, size: 2.0, entryPrice: 3500, actualPrice: 3412, pnl: 176, pnlPercent: 2.51 }
    ]
  },
  
  executeOrder: async (order: { symbol: string, type: 'buy' | 'sell', amount: number, leverage: number }) => {
    const res = await fetch(`${API_BASE_URL}/playground/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(order)
    })
    return handleResponse<any>(res)
  },
  
  closePosition: async (positionId: string) => {
    const res = await fetch(`${API_BASE_URL}/playground/positions/${positionId}/close`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any>(res)
  },

  getOrderHistory: async () => {
    const res = await fetch(`${API_BASE_URL}/playground/history`, {
      headers: { ...getAuthHeaders() }
    })
    return handleResponse<any[]>(res).catch(() => [])
  }
};

export const helpService = {
  getArticles: async () => {
    const res = await fetch(`${API_BASE_URL}/help/articles`)
    return handleResponse<any[]>(res).catch(() => [])
  },
  
  getGlossary: async (letter?: string) => {
    const url = letter ? `${API_BASE_URL}/help/glossary?letter=${letter}` : `${API_BASE_URL}/help/glossary`
    const res = await fetch(url)
    return handleResponse<any[]>(res).catch(() => [
      { term: 'Acción (Stock)', definition: 'Título que representa una parte alícuota del capital social de una sociedad anónima.' },
      { term: 'Bróker', definition: 'Individuo o firma que actúa como intermediario entre un comprador y un vendedor.' },
      { term: 'Dividendo', definition: 'Parte del beneficio de una empresa que se reparte entre sus accionistas.' }
    ])
  },

  sendContactMessage: async (data: { name: string; email: string; message: string }) => {
    const res = await fetch(`${API_BASE_URL}/help/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return handleResponse<any>(res)
  },

  getTutorials: async () => {
    const res = await fetch(`${API_BASE_URL}/help/tutorials`)
    return handleResponse<any[]>(res).catch(() => [])
  }
};

export const academyServiceNew = {
  getCourses: async (): Promise<Course[]> => {
    const res = await fetch(`${API_BASE_URL}/courses`)
    return handleResponse<Course[]>(res).catch(() => [])
  }
};