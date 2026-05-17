import { useState, useEffect } from 'react'
import { marketService } from '../services/api'

export function useMarketData(intervalMs = 30000) {
  const [cryptos, setCryptos] = useState([])
  const [stocks, setStocks] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const data = await marketService.getRealtime()
      setCryptos(data.cryptocurrencies || [])
      setStocks(data.stocks || [])
    } catch (e) {
      console.error('Error fetching market data:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, intervalMs)
    return () => clearInterval(interval)
  }, [intervalMs])

  return { cryptos, stocks, loading, refresh: fetchData }
}