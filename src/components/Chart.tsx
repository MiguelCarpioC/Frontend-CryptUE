/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { marketService } from '../services/api';

interface ChartProps {
  timeframe: string;
}

function generateMockHistory(timeframe: string, baseValue: number): { name: string; value: number }[] {
  const data = [];
  const now = new Date();
  let points = 7;
  let interval = 1;
  
  switch(timeframe) {
    case '1D': points = 24; interval = 1; break;
    case '1S': points = 7; interval = 1; break;
    case '1M': points = 30; interval = 1; break;
    case '1Y': points = 12; interval = 30; break;
  }
  
  for (let i = points - 1; i >= 0; i--) {
    const date = new Date(now);
    if (timeframe === '1D') {
      date.setHours(date.getHours() - i);
    } else if (timeframe === '1S') {
      date.setDate(date.getDate() - i);
    } else if (timeframe === '1M') {
      date.setDate(date.getDate() - i);
    } else {
      date.setDate(date.getDate() - (i * 30));
    }
    
    const variation = (Math.random() - 0.5) * (baseValue * 0.08);
    const trend = (points - i) * (baseValue * 0.01);
    data.push({
      name: timeframe === '1D' ? date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) :
            timeframe === '1Y' ? date.toLocaleDateString('es-ES', { month: 'short' }) :
            date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      value: Math.max(0, baseValue + trend + variation)
    });
  }
  return data;
}

export default function Chart({ timeframe }: ChartProps) {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        const historyData = await marketService.getPortfolioHistory(timeframe);
        if (historyData && historyData.length > 0) {
          setData(historyData);
        } else {
          setData(generateMockHistory(timeframe, 54209.12));
        }
      } catch (error) {
        console.error('Error fetching chart data:', error);
        setData(generateMockHistory(timeframe, 54209.12));
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [timeframe]);

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
          <YAxis hide domain={['dataMin - 1000', 'dataMax + 1000']} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#12161F', borderRadius: '16px', border: '1px solid #1e293b', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}
            labelStyle={{ fontWeight: 800, color: '#6366f1' }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#6366f1"
            strokeWidth={4}
            fillOpacity={1}
            fill="url(#colorValue)"
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
