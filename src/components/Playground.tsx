/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Wallet, 
  Brain, 
  ShoppingBag, 
  History, 
  Lightbulb,
  ArrowRight,
  TrendingDown,
  Bitcoin,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useState, useEffect } from 'react';
import { playgroundService, marketService } from '../services/api';
import { Position } from '../types';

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

interface CryptoData {
  symbol: string;
  name: string;
  price: number;
  high_24h: number;
  change_24h: number;
}

export default function Playground() {
  const { t, language } = useLanguage();
  const [positions, setPositions] = useState<Position[]>([]);
  const [balance, setBalance] = useState({ balance: 50000, daily_change: 0 });
  const [selectedAsset, setSelectedAsset] = useState('BTC');
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState(1000);
  const [leverage, setLeverage] = useState(5);
  const [timeframe, setTimeframe] = useState('1H');
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [cryptoData, setCryptoData] = useState<CryptoData | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [positionsData, balanceData, cryptos] = await Promise.all([
        playgroundService.getPositions(),
        playgroundService.getBalance(),
        marketService.getCryptos()
      ]);
      
      setPositions(positionsData);
      setBalance(balanceData);
      
      const btc = cryptos.find((c: any) => c.symbol === 'BTC')
      if (btc) {
        setCryptoData(btc)
      } else {
        setCryptoData({
          symbol: 'BTC',
          name: 'Bitcoin',
          price: 64231.50,
          high_24h: 65100,
          change_24h: 2.4
        })
      }
    } catch (error) {
      console.error('Error loading playground data:', error)
      setCryptoData({
        symbol: 'BTC',
        name: 'Bitcoin',
        price: 64231.50,
        high_24h: 65100,
        change_24h: 2.4
      })
    }
  }

  const handleExecuteOrder = async () => {
    setOrderLoading(true)
    setOrderError('')
    
    try {
      await playgroundService.executeOrder({
        symbol: selectedAsset,
        type: orderType,
        amount,
        leverage
      })
      
      setOrderSuccess(true)
      setTimeout(() => {
        setOrderSuccess(false)
        loadData()
      }, 2000)
    } catch (error) {
      setOrderError(language === 'es' ? 'Error al ejecutar la orden' : 'Error executing order')
    } finally {
      setOrderLoading(false)
    }
  }

  const handleClosePosition = async (positionId: string) => {
    try {
      await playgroundService.closePosition(positionId)
      loadData()
    } catch (error) {
      console.error('Error closing position:', error)
    }
  }

  const orderValue = amount * leverage
  const fee = orderValue * 0.001

  return (
    <main className="ml-64 pt-24 px-8 pb-12 min-h-screen">
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-7xl mx-auto space-y-12"
      >
        {/* Top Row: Balance & Market Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Balance Card */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-4 bg-surface-dim border border-slate-800 rounded-4xl p-10 shadow-2xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl opacity-20" />
            <div className="flex justify-between items-start mb-6">
              <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-none">{t.playground.simulatorBalance}</span>
              <Wallet className="text-indigo-400" size={24} />
            </div>
            <div className="flex items-baseline gap-3">
              <h2 className="text-5xl font-black text-white tracking-tighter">{balance.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</h2>
              <span className="text-indigo-400 font-bold text-xs uppercase italic">{t.playground.cryptCoins}</span>
            </div>
            <div className={`flex items-center gap-2 w-fit px-3 py-1.5 rounded-xl text-[10px] font-black mt-6 uppercase border ${balance.daily_change >= 0 ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/10' : 'text-rose-400 bg-rose-400/10 border-rose-400/10'}`}>
              <TrendingUp size={14} className={balance.daily_change < 0 ? 'rotate-180' : ''} />
              {balance.daily_change >= 0 ? '+' : ''}{balance.daily_change.toFixed(1)}% {t.playground.today}
            </div>
          </motion.div>

          {/* Market Info Widget */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-8 bg-surface-dim border border-slate-800 rounded-4xl p-8 flex flex-col md:flex-row items-center justify-between relative shadow-2xl"
          >
            <div className="space-y-6 w-full md:w-auto">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 text-3xl font-black transition-transform hover:scale-110">
                  <Bitcoin size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white tracking-tight uppercase italic leading-none">{cryptoData?.symbol || 'BTC'}/USDT</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{cryptoData?.name || 'Bitcoin'} (Simulado)</p>
                </div>
              </div>
              <div className="flex gap-16 mt-4">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">{t.playground.actualPrice}</p>
                  <p className="text-3xl font-black text-white tracking-tighter">${cryptoData?.price.toLocaleString() || '64,231.50'}</p>
                </div>
                <div className="border-l border-slate-700 pl-12">
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">{t.playground.max24h}</p>
                  <p className="text-xl font-black text-white/80">${cryptoData?.high_24h?.toLocaleString() || '65,100.00'}</p>
                </div>
              </div>
            </div>

            {/* Learning Insight */}
            <div className="mt-8 md:mt-0 max-w-[320px] bg-indigo-600/5 p-6 rounded-3xl border border-indigo-500/20 shadow-inner relative group">
              <div className="absolute -top-3 -left-3 bg-indigo-600 p-2 rounded-xl shadow-lg group-hover:rotate-12 transition-transform">
                <Brain className="text-white" size={20} />
              </div>
              <div className="pt-2">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">{t.playground.cryptInsight.title}</span>
                <p className="text-xs text-slate-400 leading-relaxed font-medium mt-3">
                  {t.playground.cryptInsight.desc}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Middle Row: Terminal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:h-[550px]">
          {/* Chart Section */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-8 bg-surface-dim border border-slate-800 rounded-4xl p-8 flex flex-col shadow-2xl relative overflow-hidden"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="flex gap-2 bg-slate-900 overflow-hidden p-1 rounded-xl border border-slate-800">
                {['1H', '4H', '1D', '1W'].map((interval) => (
                  <button 
                    key={interval}
                    onClick={() => setTimeframe(interval)}
                    className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                      timeframe === interval ? 'bg-indigo-600 text-white shadow-lg' : 'hover:text-white text-slate-500'
                    }`}
                  >
                    {interval}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.22em]">{t.playground.chart.marketOpen}</span>
              </div>
            </div>

            {/* Simulated Chart */}
            <div className="flex-grow bg-slate-900/50 rounded-3xl flex items-end p-6 gap-2 border border-slate-800/50 overflow-hidden relative">
              <div className="w-full h-full flex items-end gap-1.5 px-4">
                {[30, 45, 40, 60, 55, 75, 70, 85, 90, 65, 80, 70, 85, 60, 95].map((height, i) => (
                  <motion.div 
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ delay: i * 0.05, duration: 0.6 }}
                    className={`flex-1 rounded-t-lg shadow-lg ${
                      i % 3 === 0 ? 'bg-indigo-600/40' : i % 3 === 1 ? 'bg-indigo-400' : 'bg-violet-600'
                    }`}
                  >
                     <div className="w-full h-1 bg-white/20 rounded-full mt-2" />
                  </motion.div>
                ))}
              </div>
              <div className="absolute inset-x-0 top-[35%] border-t-2 border-dashed border-indigo-500/20 flex items-center justify-end pointer-events-none">
                <div className="bg-indigo-600 text-white text-[10px] px-3 py-1.5 rounded-l-xl font-black shadow-2xl border-l border-t border-b border-indigo-400">
                  {cryptoData?.price.toLocaleString() || '64,231.50'}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Order Side Card */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-4 bg-surface-dim border border-slate-800 rounded-4xl p-8 shadow-2xl flex flex-col group"
          >
            <h3 className="text-2xl font-black text-white mb-8 tracking-tight uppercase italic">{t.playground.orderForm.title}</h3>
            
            {/* Success/Error Messages */}
            {orderSuccess && (
              <div className="mb-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
                <CheckCircle className="text-emerald-400" size={20} />
                <span className="text-xs font-bold text-emerald-400">
                  {language === 'es' ? 'Orden ejecutada correctamente' : 'Order executed successfully'}
                </span>
              </div>
            )}
            
            {orderError && (
              <div className="mb-4 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3">
                <AlertCircle className="text-rose-400" size={20} />
                <span className="text-xs font-bold text-rose-400">{orderError}</span>
              </div>
            )}

            <div className="flex gap-4 mb-8">
              <button 
                onClick={() => setOrderType('buy')}
                className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  orderType === 'buy' 
                    ? 'bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-400' 
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white'
                }`}
              >
                <TrendingUp size={16} />
                {t.playground.orderForm.buy}
              </button>
              <button 
                onClick={() => setOrderType('sell')}
                className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  orderType === 'sell' 
                    ? 'bg-rose-500 text-white shadow-rose-500/20 hover:bg-rose-400' 
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white'
                }`}
              >
                <TrendingDown size={16} />
                {t.playground.orderForm.sell}
              </button>
            </div>

            <div className="space-y-8 flex-grow">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">{t.playground.orderForm.amountLabel}</label>
                <div className="relative group">
                  <input 
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-sm font-black text-white focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-all outline-none" 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    min={100}
                    max={balance.balance}
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-500 tracking-widest">CRYPT</span>
                </div>
              </div>
              
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">{t.playground.orderForm.leverageLabel}</label>
                <div className="grid grid-cols-4 gap-2">
                  {['1x', '5x', '10x', '20x'].map((lev) => (
                    <button 
                      key={lev}
                      onClick={() => setLeverage(Number(lev.replace('x', '')))}
                      className={`py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
                        leverage === Number(lev.replace('x', '')) 
                          ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                          : 'bg-slate-800 border border-slate-700 text-slate-500 hover:text-white hover:border-indigo-400'
                      }`}
                    >
                      {lev}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/50 p-5 rounded-3xl border border-slate-800">
                <div className="flex justify-between text-[10px] mb-3">
                  <span className="text-slate-500 font-black uppercase tracking-widest">{t.playground.orderForm.orderValue}</span>
                  <span className="font-black text-white">{orderValue.toLocaleString()} CRYPT</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500 font-black uppercase tracking-widest">{t.playground.orderForm.simulationFee}</span>
                  <span className="font-black text-indigo-400">{fee.toFixed(2)} CRYPT</span>
                </div>
              </div>
            </div>

            <button 
              onClick={handleExecuteOrder}
              disabled={orderLoading || amount > balance.balance}
              className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] mt-10 shadow-2xl shadow-indigo-600/30 hover:bg-indigo-500 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {orderLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                t.playground.orderForm.execute
              )}
            </button>
          </motion.div>
        </div>

        {/* Positions Section */}
        <motion.div 
          variants={itemVariants}
          className="bg-surface-dim border border-slate-800 rounded-4xl shadow-2xl overflow-hidden"
        >
          <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/30">
            <h3 className="text-2xl font-black text-white tracking-tight uppercase italic">{t.playground.positions.title}</h3>
            <div className="flex gap-8">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.playground.positions.active}: {positions.length}</span>
              <button 
                onClick={() => setActiveTab(activeTab === 'active' ? 'history' : 'active')}
                className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] hover:text-white transition-colors flex items-center gap-2"
              >
                <History size={16} />
                {activeTab === 'active' ? t.playground.positions.history : t.playground.positions.active}
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-900/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-8 py-5">{t.playground.positions.asset}</th>
                  <th className="px-8 py-5">{t.playground.positions.type}</th>
                  <th className="px-8 py-5">{t.playground.positions.size}</th>
                  <th className="px-8 py-5">{t.playground.positions.entryPrice}</th>
                  <th className="px-8 py-5">{t.playground.positions.actualPrice}</th>
                  <th className="px-8 py-5 text-right">{t.playground.positions.pnl}</th>
                  <th className="px-8 py-5">{t.playground.positions.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/30">
                {positions.length > 0 ? positions.map((pos) => (
                  <tr key={pos.id} className="hover:bg-indigo-600/5 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-800 rounded-2xl flex items-center justify-center text-white text-xs font-black shadow-lg">
                          {pos.symbol.substring(0, 3)}
                        </div>
                        <span className="font-black text-white tracking-tight uppercase">{pos.symbol}/USDT</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`${pos.type === 'long' ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/10' : 'text-rose-400 bg-rose-400/10 border-rose-400/10'} px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border`}>
                        {pos.type === 'long' ? t.playground.positions.long : t.playground.positions.short}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-sm font-black text-white">{pos.size} {pos.symbol}</td>
                    <td className="px-8 py-6 text-xs font-bold text-slate-500">${pos.entryPrice.toLocaleString()}</td>
                    <td className="px-8 py-6 text-xs font-bold text-slate-500">${pos.actualPrice.toLocaleString()}</td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`${pos.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'} font-black text-sm`}>
                          {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toLocaleString()}
                        </span>
                        <span className={`text-[9px] font-black ${pos.pnlPercent >= 0 ? 'text-emerald-500' : 'text-rose-500'} uppercase`}>
                          {pos.pnlPercent >= 0 ? '+' : ''}{pos.pnlPercent}%
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <button 
                        onClick={() => handleClosePosition(pos.id)}
                        className="bg-slate-800 text-slate-400 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-md"
                      >
                        {t.playground.positions.close}
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="px-8 py-12 text-center text-slate-500 font-bold">
                      {language === 'es' ? 'No hay posiciones abiertas' : 'No open positions'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Footer Academic Tip */}
        <motion.div 
          variants={itemVariants}
          className="bg-gradient-to-br from-indigo-600 to-violet-800 text-white rounded-4xl p-12 flex flex-col md:flex-row items-center gap-10 shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-48 -mt-48 blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
          <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center shrink-0 shadow-2xl backdrop-blur-sm">
            <Lightbulb className="text-white" size={40} />
          </div>
          <div className="flex-1">
            <h4 className="text-3xl font-black mb-3 tracking-tight uppercase italic">{t.playground.footerTip.title}</h4>
            <p className="text-indigo-100/80 max-w-2xl text-sm font-bold uppercase tracking-widest leading-relaxed">
              {t.playground.footerTip.desc}
            </p>
          </div>
          <button 
            className="bg-white text-indigo-600 px-10 py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-100 transition-all flex items-center gap-3 group shadow-2xl active:scale-95 whitespace-nowrap"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'academy' }))}
          >
            {t.playground.footerTip.action}
            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
          </button>
        </motion.div>
      </motion.div>
    </main>
  );
}