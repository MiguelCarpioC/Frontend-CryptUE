/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, Bell, Languages, CheckCircle2, Clock, X, TrendingUp, TrendingDown, BarChart2 } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useRef, useEffect } from 'react';
import { notificationService, userService, marketService } from '../services/api';
import { Notification } from '../types';
import { useAuth } from '../hooks/useAuth';

const DEFAULT_ASSETS = [
  { symbol: 'BTC', name: 'Bitcoin', price: 63421, change_24h: 2.4, type: 'crypto' },
  { symbol: 'ETH', name: 'Ethereum', price: 3412, change_24h: 1.8, type: 'crypto' },
  { symbol: 'SOL', name: 'Solana', price: 145.50, change_24h: 5.2, type: 'crypto' },
  { symbol: 'BNB', name: 'BNB', price: 592.30, change_24h: -0.5, type: 'crypto' },
  { symbol: 'XRP', name: 'Ripple', price: 0.52, change_24h: -1.2, type: 'crypto' },
  { symbol: 'ADA', name: 'Cardano', price: 0.45, change_24h: 3.1, type: 'crypto' },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 178.50, change_24h: 1.2, type: 'stock' },
  { symbol: 'MSFT', name: 'Microsoft', price: 425.80, change_24h: 0.8, type: 'stock' },
  { symbol: 'GOOGL', name: 'Alphabet', price: 175.20, change_24h: -0.3, type: 'stock' },
  { symbol: 'TSLA', name: 'Tesla', price: 248.90, change_24h: 2.5, type: 'stock' },
  { symbol: 'NVDA', name: 'NVIDIA', price: 875.40, change_24h: 3.8, type: 'stock' },
];

interface HeaderProps {
  setView: (view: any) => void;
}

export default function Header({ setView }: HeaderProps) {
  const { t, language, setLanguage } = useLanguage();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof DEFAULT_ASSETS>([]);
  const notificationRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchAssets = async () => {
      if (searchQuery.trim().length < 1) {
        setSearchResults([]);
        setShowSearchResults(false);
        return;
      }

      try {
        const [cryptos, stocks] = await Promise.all([
          marketService.getCryptos(),
          marketService.getStocks()
        ]);

        const allAssets = [
          ...(cryptos.length > 0 ? cryptos : DEFAULT_ASSETS.filter(a => a.type === 'crypto')).map((c: any) => ({ ...c, type: 'crypto' })),
          ...(stocks.length > 0 ? stocks : DEFAULT_ASSETS.filter(a => a.type === 'stock')).map((s: any) => ({ ...s, type: 'stock' }))
        ];

        const filtered = allAssets.filter((asset: any) =>
          asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          asset.symbol.toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 8);

        setSearchResults(filtered);
        setShowSearchResults(filtered.length > 0);
      } catch (error) {
        const filtered = DEFAULT_ASSETS.filter(asset =>
          asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          asset.symbol.toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 8);
        setSearchResults(filtered);
        setShowSearchResults(filtered.length > 0);
      }
    };

    const debounce = setTimeout(searchAssets, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleNotificationClick = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && searchResults.length > 0) {
      setShowSearchResults(false);
    }
  };

  const handleAssetClick = (asset: any) => {
    setView('market');
    setSearchQuery('');
    setShowSearchResults(false);
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'market' }));
  };

  const getLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      beginner: 'Inversor',
      intermediate: 'Inversor Pro',
      advanced: 'Experto'
    }
    return labels[level] || level
  }

  return (
    <header className="fixed top-0 right-0 left-64 h-20 bg-surface/80 backdrop-blur-md border-b border-white/5 px-8 flex items-center justify-between z-40">
      <div className="flex-1 max-w-xl relative" ref={searchRef}>
        <form onSubmit={handleSearch}>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-secondary transition-colors" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchResults.length > 0 && setShowSearchResults(true)}
              placeholder={t.header.search}
              className="w-full bg-slate-800/50 border border-slate-700/50 pl-10 pr-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white placeholder:text-slate-600 rounded-xl focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
            />
          </div>
        </form>

        <AnimatePresence>
          {showSearchResults && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full mt-2 w-full bg-surface-dim border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50"
            >
              <div className="p-2">
                {searchResults.map((asset: any) => (
                  <button
                    key={asset.symbol}
                    onClick={() => handleAssetClick(asset)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/50 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${asset.type === 'crypto' ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {asset.type === 'crypto' ? '₿' : '📈'}
                      </div>
                      <div>
                        <p className="text-xs font-black text-white group-hover:text-secondary transition-colors">{asset.symbol}</p>
                        <p className="text-[10px] text-slate-500 font-bold">{asset.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-white">${asset.price?.toLocaleString()}</p>
                      <p className={`text-[10px] font-bold flex items-center gap-1 ${asset.change_24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {asset.change_24h >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {asset.change_24h >= 0 ? '+' : ''}{asset.change_24h?.toFixed(2) || '0.00'}%
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex bg-slate-800/80 rounded-full p-1 border border-slate-700">
          <button
            onClick={() => setLanguage('es')}
            className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all ${
              language === 'es' ? 'bg-secondary text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            ES
          </button>
          <button
            onClick={() => setLanguage('en')}
            className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all ${
              language === 'en' ? 'bg-secondary text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`relative p-2 rounded-xl transition-all ${showNotifications ? 'bg-secondary/10 text-secondary' : 'text-slate-400 hover:text-white'}`}
          >
            <Bell size={20} />
            {notifications.some(n => !n.read) && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-secondary rounded-full border-2 border-surface" />
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-4 w-96 bg-surface-dim border border-slate-800 rounded-3xl shadow-2xl overflow-hidden z-50 p-2"
              >
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">{t.notifications.title}</h3>
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-white transition-colors"
                  >
                    {t.notifications.markAllRead}
                  </button>
                </div>
                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                  {notifications.length > 0 ? (
                    notifications.map((item: Notification) => (
                      <div 
                        key={item.id}
                        onClick={() => handleNotificationClick(item.id)}
                        className={`p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all cursor-pointer group ${!item.read ? 'bg-secondary/5' : ''}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="text-xs font-black text-white group-hover:text-secondary transition-colors italic tracking-tight">{item.title}</h4>
                          <span className="text-[9px] font-bold text-slate-500 uppercase flex items-center gap-1">
                            <Clock size={10} />
                            {item.time}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-bold">{item.message}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-12 text-center">
                      <CheckCircle2 size={32} className="text-slate-700 mx-auto mb-4" />
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.notifications.empty}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setView('playground')}
          className="bg-secondary text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-secondary/10"
        >
          {t.header.investNow}
        </motion.button>

        <div 
          className="flex items-center gap-3 border-l border-white/10 pl-6 cursor-pointer hover:opacity-80 transition-opacity group"
          onClick={() => setView('profile')}
        >
          <div className="text-right">
            <p className="text-xs font-bold text-white group-hover:text-secondary transition-colors">{user?.name || user?.username || 'Usuario'}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{user?.level ? getLevelLabel(user.level) : t.header.proInvestor}</p>
          </div>
          <div className="w-10 h-10 rounded-full border border-slate-700 p-0.5 overflow-hidden group-hover:border-secondary transition-colors">
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&h=150&auto=format&fit=crop"}
              alt="User"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
}