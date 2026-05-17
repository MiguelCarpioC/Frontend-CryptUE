/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TrendingUp, TrendingDown, Lightbulb, Info, RefreshCw, Search, Heart, MessageCircle, Share2, X, ThumbsUp, Flame, Brain, TrendingUpIcon, Send } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { marketService, blogService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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

interface CryptoData {
  symbol: string;
  name: string;
  price: number;
  change_24h: number;
  high_24h: number;
  low_24h: number;
  volume_24h: number;
  market_cap: number;
}

interface Prediction {
  id: string;
  tag: string;
  time: string;
  title: string;
  desc: string;
}

interface MarketStats {
  volume: string;
  dominance: string;
  high_24h: string;
  low_24h: string;
}

interface Sentiment {
  value: number;
  label: string;
}

const ASSET_ICONS: Record<string, string> = {
  BTC: '₿', ETH: 'Ξ', BNB: '◎', SOL: '◎', XRP: '✕', ADA: '₳', 
  DOGE: 'Ð', DOT: '●', MATIC: '⬡', LTC: 'Ł', AVAX: '▲', LINK: '⬡',
  AAPL: '📈', MSFT: '📈', GOOGL: '🔍', AMZN: '📦', TSLA: '🚗', NVDA: '🎮'
};

const DEFAULT_CRYPTOS = [
  { symbol: 'BTC', name: 'Bitcoin', price: 63421, change_24h: 2.4, high_24h: 64100, low_24h: 62800, volume_24h: 28000000000, market_cap: 1240000000000 },
  { symbol: 'ETH', name: 'Ethereum', price: 3412, change_24h: 1.8, high_24h: 3500, low_24h: 3350, volume_24h: 15000000000, market_cap: 410000000000 },
  { symbol: 'SOL', name: 'Solana', price: 145.50, change_24h: 5.2, high_24h: 148, low_24h: 138, volume_24h: 3200000000, market_cap: 64000000000 },
  { symbol: 'BNB', name: 'BNB', price: 592.30, change_24h: -0.5, high_24h: 598, low_24h: 585, volume_24h: 1800000000, market_cap: 87000000000 },
  { symbol: 'XRP', name: 'Ripple', price: 0.52, change_24h: -1.2, high_24h: 0.54, low_24h: 0.51, volume_24h: 1500000000, market_cap: 28000000000 },
  { symbol: 'ADA', name: 'Cardano', price: 0.45, change_24h: 3.1, high_24h: 0.47, low_24h: 0.43, volume_24h: 800000000, market_cap: 16000000000 },
];

const DEFAULT_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 178.50, change_24h: 1.2, high_24h: 180, low_24h: 176, volume_24h: 52000000, market_cap: 2800000000000 },
  { symbol: 'MSFT', name: 'Microsoft', price: 425.80, change_24h: 0.8, high_24h: 428, low_24h: 422, volume_24h: 21000000, market_cap: 3160000000000 },
  { symbol: 'GOOGL', name: 'Alphabet', price: 175.20, change_24h: -0.3, high_24h: 177, low_24h: 174, volume_24h: 18000000, market_cap: 2180000000000 },
  { symbol: 'TSLA', name: 'Tesla', price: 248.90, change_24h: 2.5, high_24h: 252, low_24h: 242, volume_24h: 95000000, market_cap: 790000000000 },
  { symbol: 'NVDA', name: 'NVIDIA', price: 875.40, change_24h: 3.8, high_24h: 882, low_24h: 850, volume_24h: 45000000, market_cap: 2160000000000 },
];

export default function MarketAnalysis() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState('1H');
  const [typeFilter, setTypeFilter] = useState<'crypto' | 'stocks'>('crypto');
  const [assetFilter, setAssetFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cryptoData, setCryptoData] = useState<CryptoData | null>(null);
  const [allCryptos, setAllCryptos] = useState<CryptoData[]>(DEFAULT_CRYPTOS);
  const [allStocks, setAllStocks] = useState<CryptoData[]>(DEFAULT_STOCKS);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [marketStats, setMarketStats] = useState<MarketStats>({ volume: '1.2B', dominance: '52.8%', high_24h: '44,120', low_24h: '42,800' });
  const [sentiment, setSentiment] = useState<Sentiment>({ value: 78, label: 'ExtremeGreed' });
  const [selectedAsset, setSelectedAsset] = useState('BTC');
  const [chartData, setChartData] = useState<{ name: string; value: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedPrediction, setSelectedPrediction] = useState<Prediction | null>(null);
  const [reactions, setReactions] = useState<Record<string, { type: string; count: number }>>({});
  const [comments, setComments] = useState<Record<string, { user: string; text: string; time: string }[]>>({});
  const [newComment, setNewComment] = useState('');
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null);

  const generateChartData = (basePrice: number, timeframe: string): { name: string; value: number }[] => {
    const data = [];
    const points = timeframe === '1H' ? 24 : timeframe === '4H' ? 24 : timeframe === '1D' ? 24 : 7;
    const now = new Date();
    
    for (let i = points - 1; i >= 0; i--) {
      const date = new Date(now);
      if (timeframe === '1H') date.setHours(date.getHours() - i);
      else if (timeframe === '4H') date.setHours(date.getHours() - i * 4);
      else if (timeframe === '1D') date.setHours(date.getHours() - i);
      else date.setDate(date.getDate() - i);
      
      const variation = (Math.random() - 0.5) * (basePrice * 0.04);
      const trend = (points - i) * (basePrice * 0.002);
      data.push({
        name: timeframe === '1H' || timeframe === '4H' 
          ? date.toLocaleTimeString('es-ES', { hour: '2-digit' })
          : date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
        value: Math.max(0, basePrice + trend + variation)
      });
    }
    return data;
  };

  const loadData = async (isAutoRefresh = false) => {
    if (isAutoRefresh) setIsUpdating(true);
    try {
      setIsLoading(!isAutoRefresh);
      const [cryptos, stocks, predictionsData, stats, sentimentData] = await Promise.all([
        marketService.getCryptos(),
        marketService.getStocks(),
        blogService.getPredictions(),
        marketService.getMarketStats(),
        marketService.getMarketSentiment()
      ]);

      if (cryptos.length > 0) setAllCryptos(cryptos);
      if (stocks.length > 0) setAllStocks(stocks);

      const currentData = typeFilter === 'crypto' 
        ? (cryptos.length > 0 ? cryptos : DEFAULT_CRYPTOS)
        : (stocks.length > 0 ? stocks : DEFAULT_STOCKS);
      
      const selected = currentData.find((c: any) => c.symbol === selectedAsset) || currentData[0];
      setCryptoData(selected);
      
      const historyData = await marketService.getCryptoHistory(selectedAsset, timeframe);
      setChartData(historyData.length > 0 ? historyData : generateChartData(selected.price, timeframe));

      setPredictions(predictionsData.length > 0 ? predictionsData : [
        { id: '1', tag: 'TENDENCIA', time: '2h', title: 'Resistencia Clave en $45k', desc: 'Nuestros analistas observan una acumulación significativa en la zona baja.' },
        { id: '2', tag: 'CONSEJO', time: '5h', title: 'Gestión de Riesgo en Longs', desc: 'Para usuarios avanzados: Recomendamos ajustar el Stop-Loss dinámico.' }
      ]);

      setMarketStats(stats);
      setSentiment(sentimentData);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error loading market data:', error);
      const currentList = typeFilter === 'crypto' ? DEFAULT_CRYPTOS : DEFAULT_STOCKS;
      const selected = currentList.find(c => c.symbol === selectedAsset) || currentList[0];
      setCryptoData(selected);
      setChartData(generateChartData(selected.price, timeframe));
    } finally {
      setIsLoading(false);
      setIsUpdating(false);
    }
  };

  const loadPredictionDetail = async (prediction: Prediction) => {
    try {
      const [detail, commentsData] = await Promise.all([
        blogService.getPredictionDetail(prediction.id),
        blogService.getPredictionComments(prediction.id)
      ]);
      
      if (detail) {
        setSelectedPrediction({
          ...prediction,
          desc: detail.content || detail.desc || prediction.desc
        });
      } else {
        setSelectedPrediction(prediction);
      }
      
      setComments({
        ...comments,
        [prediction.id]: commentsData.map((c: any) => ({
          user: c.username || c.user_name || 'Usuario',
          text: c.text || c.content || '',
          time: c.created_at ? new Date(c.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Ahora'
        }))
      });
    } catch (error) {
      console.error('Error loading prediction detail:', error);
      setSelectedPrediction(prediction);
    }
  };

  const handleReaction = async (predictionId: string, type: 'like' | 'fire' | 'bullish') => {
    const current = reactions[predictionId];
    try {
      await blogService.addPredictionReaction(predictionId, type);
      if (current?.type === type) {
        const newReactions = { ...reactions };
        delete newReactions[predictionId];
        setReactions(newReactions);
      } else {
        setReactions({ ...reactions, [predictionId]: { type, count: current ? current.count + 1 : 1 } });
      }
    } catch (error) {
      console.error('Error adding reaction:', error);
      if (current?.type === type) {
        const newReactions = { ...reactions };
        delete newReactions[predictionId];
        setReactions(newReactions);
      } else {
        setReactions({ ...reactions, [predictionId]: { type, count: current ? current.count + 1 : 1 } });
      }
    }
  };

  const handleAddComment = async (predictionId: string) => {
    if (!newComment.trim()) return;
    try {
      await blogService.addPredictionComment(predictionId, newComment);
      const currentComments = comments[predictionId] || [];
      setComments({
        ...comments,
        [predictionId]: [...currentComments, { user: user?.username || 'Usuario', text: newComment, time: language === 'es' ? 'Ahora' : 'Just now' }]
      });
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
      const currentComments = comments[predictionId] || [];
      setComments({
        ...comments,
        [predictionId]: [...currentComments, { user: user?.username || 'Usuario', text: newComment, time: language === 'es' ? 'Ahora' : 'Just now' }]
      });
      setNewComment('');
    }
  };

  const handleShare = async (prediction: Prediction) => {
    try {
      await blogService.sharePrediction(prediction.id);
      if (navigator.share) {
        await navigator.share({ title: prediction.title, text: prediction.desc });
      } else {
        await navigator.clipboard.writeText(`${prediction.title} - ${prediction.desc}`);
      }
    } catch (error) {
      console.error('Error sharing:', error);
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${prediction.title} - ${prediction.desc}`);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => loadData(true), 10000);
    return () => clearInterval(interval);
  }, [selectedAsset, timeframe, typeFilter]);

  useEffect(() => {
    if (cryptoData) {
      setChartData(generateChartData(cryptoData.price, timeframe));
    }
  }, [timeframe, cryptoData]);

  const handleAssetSelect = (symbol: string) => {
    setSelectedAsset(symbol);
    const currentList = typeFilter === 'crypto' ? allCryptos : allStocks;
    const asset = currentList.find((c: any) => c.symbol === symbol);
    if (asset) {
      setCryptoData(asset);
      loadData();
    }
  };

  const filteredAssets = (typeFilter === 'crypto' ? allCryptos : allStocks).filter((asset: any) => {
    const matchesSearch = searchQuery === '' || 
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.symbol.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = assetFilter === 'all' || 
      (assetFilter === 'gainers' && asset.change_24h > 0) ||
      (assetFilter === 'losers' && asset.change_24h < 0);
    return matchesSearch && matchesFilter;
  });

  const getSentimentLabel = (value: number) => {
    if (value < 25) return language === 'es' ? 'Miedo Extremo' : 'Extreme Fear'
    if (value < 45) return language === 'es' ? 'Miedo' : 'Fear'
    if (value < 55) return language === 'es' ? 'Neutral' : 'Neutral'
    if (value < 75) return language === 'es' ? 'Codicia' : 'Greed'
    return language === 'es' ? 'Codicia Extrema' : 'Extreme Greed'
  }

  const getSentimentColor = (value: number) => {
    if (value < 25) return 'text-rose-400'
    if (value < 45) return 'text-orange-400'
    if (value < 55) return 'text-yellow-400'
    if (value < 75) return 'text-emerald-400'
    return 'text-indigo-400'
  }

  return (
    <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto space-y-8"
      >
        {/* Header */}
        <div>
          <motion.h1 variants={itemVariants} className="text-4xl font-black text-white tracking-tight uppercase">{t.market.title}</motion.h1>
          <motion.p variants={itemVariants} className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-2">{t.market.desc}</motion.p>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Main Chart Section */}
          <motion.div 
            variants={itemVariants}
            className="col-span-12 xl:col-span-8 bg-surface-dim border border-slate-800 rounded-4xl p-6 relative overflow-hidden flex flex-col gap-6 shadow-2xl"
          >
<div className="flex justify-between items-center relative z-10">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${typeFilter === 'crypto' ? 'bg-orange-500/20 text-orange-500' : 'bg-emerald-500/20 text-emerald-500'} rounded-2xl flex items-center justify-center text-2xl font-bold`}>
                  {ASSET_ICONS[selectedAsset] || '📊'}
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white leading-none">{selectedAsset}/USDT</h2>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{cryptoData?.name || 'Bitcoin'} / Tether</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                  <span className={`w-1.5 h-1.5 rounded-full ${isUpdating ? 'bg-yellow-400 animate-pulse' : 'bg-emerald-400'}`} />
                  {language === 'es' ? 'Actualizado' : 'Updated'}: {lastUpdate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  {isUpdating && <RefreshCw size={10} className="ml-1 animate-spin" />}
                </div>
                <div className="flex gap-2">
                  {['1H', '4H', '1D', '1W'].map(p => (
                    <button 
                      key={p}
                      onClick={() => setTimeframe(p)}
                      className={`px-4 py-2 text-[10px] font-bold rounded-xl transition-all ${timeframe === p ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Dynamic Chart */}
            <div className="h-[350px] w-full bg-slate-900/50 rounded-2xl border border-white/5 relative p-4">
               <div className="absolute top-4 right-4 flex items-center gap-3">
                 <span className={`text-sm font-bold px-3 py-1.5 rounded-xl ${cryptoData?.change_24h >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                   {cryptoData?.change_24h >= 0 ? '+' : ''}{cryptoData?.change_24h?.toFixed(2) || '0.00'}%
                 </span>
                 <div className="bg-primary-container text-white px-4 py-2 rounded-xl text-xs font-black shadow-xl border border-white/10">
                   ${cryptoData?.price?.toLocaleString() || '43,285.50'}
                 </div>
               </div>
               
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                   <defs>
                     <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                       <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                   <XAxis 
                     dataKey="name" 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }}
                     dy={10}
                   />
                   <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#12161F', borderRadius: '16px', border: '1px solid #1e293b', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}
                     labelStyle={{ fontWeight: 800, color: '#6366f1' }}
                   />
                   <Area
                     type="monotone"
                     dataKey="value"
                     stroke="#6366f1"
                     strokeWidth={3}
                     fillOpacity={1}
                     fill="url(#colorValue)"
                     animationDuration={800}
                   />
                 </AreaChart>
               </ResponsiveContainer>
            </div>

            {/* RSI/Indicators Area */}
            <div className="pt-6 border-t border-white/5">
                <div className="flex justify-between items-center mb-4">
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">RSI (14): <span className="text-indigo-400">62.45</span></p>
                </div>
                <div className="h-12 w-full bg-slate-800/40 rounded-xl overflow-hidden relative border border-white/5">
                   <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1000 100">
                      <path d="M0,70 L100,60 L200,80 L300,50 L400,65 L500,40 L600,55 L700,30 L800,45 L900,20 L1000,40" fill="none" stroke="#6366f1" strokeWidth="2" />
                   </svg>
                </div>
            </div>
          </motion.div>

          {/* Asset List with Filters */}
          <motion.div variants={itemVariants} className="col-span-12 bg-surface-dim border border-slate-800 rounded-4xl p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => { setTypeFilter('crypto'); setSelectedAsset('BTC'); }}
                  className={`px-6 py-3 text-xs font-bold rounded-2xl transition-all ${typeFilter === 'crypto' ? 'bg-orange-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  {language === 'es' ? 'Criptomonedas' : 'Cryptocurrencies'}
                </button>
                <button
                  onClick={() => { setTypeFilter('stocks'); setSelectedAsset('AAPL'); }}
                  className={`px-6 py-3 text-xs font-bold rounded-2xl transition-all ${typeFilter === 'stocks' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  {language === 'es' ? 'Acciones' : 'Stocks'}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    placeholder={language === 'es' ? 'Buscar...' : 'Search...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <button
                  onClick={() => setAssetFilter('all')}
                  className={`px-3 py-2 text-[10px] font-bold rounded-xl transition-all ${assetFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  {language === 'es' ? 'Todos' : 'All'}
                </button>
                <button
                  onClick={() => setAssetFilter('gainers')}
                  className={`px-3 py-2 text-[10px] font-bold rounded-xl transition-all ${assetFilter === 'gainers' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  ↑ {language === 'es' ? 'Ganadores' : 'Gainers'}
                </button>
                <button
                  onClick={() => setAssetFilter('losers')}
                  className={`px-3 py-2 text-[10px] font-bold rounded-xl transition-all ${assetFilter === 'losers' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  ↓ {language === 'es' ? 'Perdedores' : 'Losers'}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {filteredAssets.map((asset: any) => (
                <button
                  key={asset.symbol}
                  onClick={() => handleAssetSelect(asset.symbol)}
                  className={`p-4 rounded-2xl border transition-all text-left ${selectedAsset === asset.symbol 
                    ? 'bg-indigo-600/20 border-indigo-500' 
                    : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-bold">{ASSET_ICONS[asset.symbol] || '📊'}</span>
                    <span className="text-xs font-black text-white">{asset.symbol}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate mb-2">{asset.name}</p>
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-bold text-white">${asset.price.toLocaleString()}</span>
                    <span className={`text-[10px] font-bold ${asset.change_24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {asset.change_24h >= 0 ? '+' : ''}{asset.change_24h?.toFixed(2) || '0.00'}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Sentiment Panel - Right side */}
          <div className="col-span-12 xl:col-span-4 flex flex-col gap-6">
            <motion.div variants={itemVariants} className="bg-surface-dim border border-slate-800 rounded-3xl p-5 shadow-xl">
               <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4">{t.market.sentiment}</h4>
               <div className="flex justify-between items-end mb-3">
                  <span className="text-lg font-black text-white uppercase tracking-tighter">{getSentimentLabel(sentiment.value)}</span>
                  <span className={`text-2xl font-black ${getSentimentColor(sentiment.value)}`}>{sentiment.value}/100</span>
               </div>
               <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${sentiment.value}%` }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                  />
               </div>
            </motion.div>

            {/* Stats Grid - Horizontal */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
              <div className="bg-surface-dim border border-slate-800 p-3 rounded-2xl shadow-lg flex flex-col gap-1 hover:border-slate-700 transition-colors">
                  <span className="text-[8px] font-bold uppercase tracking-widest text-slate-500">{t.market.volume}</span>
                  <span className="text-xl font-black text-white tracking-tight">${marketStats.volume}</span>
                  <span className={`text-[8px] font-black uppercase text-emerald-400`}>↑ 12.4%</span>
              </div>
              <div className="bg-surface-dim border border-slate-800 p-3 rounded-2xl shadow-lg flex flex-col gap-1 hover:border-slate-700 transition-colors">
                  <span className="text-[8px] font-bold uppercase tracking-widest text-slate-500">{t.market.max}</span>
                  <span className="text-xl font-black text-white tracking-tight">${marketStats.high_24h}</span>
                  <span className="text-[8px] font-black uppercase text-slate-500">{language === 'es' ? 'Estable' : 'Stable'}</span>
              </div>
              <div className="bg-surface-dim border border-slate-800 p-3 rounded-2xl shadow-lg flex flex-col gap-1 hover:border-slate-700 transition-colors">
                  <span className="text-[8px] font-bold uppercase tracking-widest text-slate-500">{t.market.min}</span>
                  <span className="text-xl font-black text-white tracking-tight">${marketStats.low_24h}</span>
                  <span className="text-[8px] font-black uppercase text-slate-500">{language === 'es' ? 'Soporte' : 'Support'}</span>
              </div>
              <div className="bg-surface-dim border border-slate-800 p-3 rounded-2xl shadow-lg flex flex-col gap-1 hover:border-slate-700 transition-colors">
                  <span className="text-[8px] font-bold uppercase tracking-widest text-slate-500">{t.market.dominance}</span>
                  <span className="text-xl font-black text-white tracking-tight">{marketStats.dominance}</span>
                  <span className={`text-[8px] font-black uppercase text-emerald-400`}>↑ 0.5%</span>
              </div>
            </motion.div>
          </div>

          {/* Prediction Blog - Full Width */}
          <motion.div variants={itemVariants} className="col-span-12 bg-surface-dim border border-slate-800 rounded-4xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
                  <Lightbulb className="text-indigo-400" size={20} />
                </div>
                <h3 className="text-lg font-black text-white tracking-tight uppercase">{t.market.predictionBlog}</h3>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all">
                {language === 'es' ? 'Ver todas' : 'View all'}
                <TrendingUp size={14} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {predictions.map((item) => (
                <div 
                  key={item.id} 
                  className="group cursor-pointer p-5 rounded-3xl bg-slate-800/30 border border-slate-700/50 hover:bg-slate-800/60 hover:border-indigo-500/50 transition-all"
                  onClick={() => loadPredictionDetail(item)}
                >
                  <div className="flex items-center gap-2 mb-3 text-[9px] font-black uppercase tracking-widest">
                    <span className="text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-lg">{item.tag}</span>
                    <span className="text-slate-600">• {item.time}</span>
                  </div>
                  <h4 className="font-black text-white text-sm mb-2 group-hover:text-indigo-400 transition-colors uppercase tracking-tight line-clamp-2">{item.title}</h4>
                  <p className="text-xs font-medium text-slate-500 leading-relaxed line-clamp-3">{item.desc}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-[10px] text-indigo-400 font-bold uppercase">{language === 'es' ? 'Leer más' : 'Read more'} →</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Prediction Modal */}
      <AnimatePresence>
        {selectedPrediction && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedPrediction(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-surface-dim border border-slate-700 rounded-4xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
                    <Brain className="text-indigo-400" size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">{selectedPrediction.tag}</span>
                    <p className="text-[10px] text-slate-500 mt-1">{selectedPrediction.time}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedPrediction(null)}
                  className="w-8 h-8 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[50vh]">
                <h2 className="text-2xl font-black text-white mb-4 uppercase tracking-tight">{selectedPrediction.title}</h2>
                <div className="prose prose-invert max-w-none">
                  <p className="text-slate-300 text-sm leading-relaxed mb-6">{selectedPrediction.desc}</p>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {language === 'es' 
                      ? 'Este análisis está basado en datos históricos y patrones técnicos. Recuerda que el mercado de criptomonedas es altamente volátil y siempre existe riesgo. Investiga antes de tomar decisiones de inversión.'
                      : 'This analysis is based on historical data and technical patterns. Remember that the cryptocurrency market is highly volatile and there is always risk. Do your research before making investment decisions.'}
                  </p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-800 bg-slate-900/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleReaction(selectedPrediction.id, 'like')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${reactions[selectedPrediction.id]?.type === 'like' ? 'bg-pink-500/20 text-pink-400' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                    >
                      <Heart size={14} className={reactions[selectedPrediction.id]?.type === 'like' ? 'fill-pink-400' : ''} />
                      <span>{reactions[selectedPrediction.id]?.type === 'like' ? reactions[selectedPrediction.id]?.count || 1 : 'Like'}</span>
                    </button>
                    <button 
                      onClick={() => handleReaction(selectedPrediction.id, 'fire')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${reactions[selectedPrediction.id]?.type === 'fire' ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                    >
                      <Flame size={14} />
                      <span>{reactions[selectedPrediction.id]?.type === 'fire' ? reactions[selectedPrediction.id]?.count || 1 : 'Fire'}</span>
                    </button>
                    <button 
                      onClick={() => handleReaction(selectedPrediction.id, 'bullish')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${reactions[selectedPrediction.id]?.type === 'bullish' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                    >
                      <TrendingUpIcon size={14} />
                      <span>{reactions[selectedPrediction.id]?.type === 'bullish' ? reactions[selectedPrediction.id]?.count || 1 : 'Bullish'}</span>
                    </button>
                  </div>
                  <button 
                    onClick={() => handleShare(selectedPrediction)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition-all"
                  >
                    <Share2 size={14} />
                    {language === 'es' ? 'Compartir' : 'Share'}
                  </button>
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">
                    {language === 'es' ? 'Comentarios' : 'Comments'} ({comments[selectedPrediction.id]?.length || 0})
                  </h4>
                  <div className="space-y-3 mb-3 max-h-32 overflow-y-auto">
                    {comments[selectedPrediction.id]?.map((comment, idx) => (
                      <div key={idx} className="bg-slate-800/50 p-2 rounded-xl">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-indigo-400">{comment.user}</span>
                          <span className="text-[8px] text-slate-600">{comment.time}</span>
                        </div>
                        <p className="text-xs text-slate-300">{comment.text}</p>
                      </div>
                    ))}
                    {(!comments[selectedPrediction.id] || comments[selectedPrediction.id].length === 0) && (
                      <p className="text-[10px] text-slate-500 text-center py-2">
                        {language === 'es' ? 'Sé el primero en comentar...' : 'Be the first to comment...'}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={language === 'es' ? 'Escribe un comentario...' : 'Write a comment...'}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAddComment(selectedPrediction.id)}
                      className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}