import { useState, useEffect } from 'react';
import { getBitcoinData, type BitcoinMarketData } from '@/lib/api';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

export default function BitcoinTicker() {
  const [data, setData] = useState<BitcoinMarketData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await getBitcoinData();
      setData(result);
    } catch (err) {
      console.error('CoinGecko error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const fmt = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const fmtCompact = (n: number) => {
    if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
    return fmt(n);
  };

  if (loading && !data) {
    return (
      <div className="flex items-center gap-4 p-4 terminal-card">
        <div className="loading-shimmer h-8 w-32 rounded" />
        <div className="loading-shimmer h-4 w-20 rounded" />
        <div className="loading-shimmer h-4 w-24 rounded" />
      </div>
    );
  }

  if (!data) return null;

  const isPositive = data.priceChangePercentage24h >= 0;

  return (
    <div className="terminal-card border-primary/20 p-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-neon-yellow/20 flex items-center justify-center">
            <span className="text-neon-yellow font-bold text-sm">₿</span>
          </div>
          <div>
            <span className="font-mono text-2xl font-bold text-foreground">{fmt(data.price)}</span>
          </div>
        </div>

        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-mono font-medium ${
          isPositive ? 'bg-neon-green/10 text-neon-green' : 'bg-neon-red/10 text-neon-red'
        }`}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          {isPositive ? '+' : ''}{data.priceChangePercentage24h.toFixed(2)}%
        </div>

        <div className="hidden sm:flex items-center gap-6 text-xs font-mono text-muted-foreground">
          <div>
            <span className="text-muted-foreground/60">24h High </span>
            <span className="text-neon-green">{fmt(data.high24h)}</span>
          </div>
          <div>
            <span className="text-muted-foreground/60">24h Low </span>
            <span className="text-neon-red">{fmt(data.low24h)}</span>
          </div>
          <div>
            <span className="text-muted-foreground/60">MCap </span>
            <span className="text-foreground">{fmtCompact(data.marketCap)}</span>
          </div>
          <div>
            <span className="text-muted-foreground/60">Vol </span>
            <span className="text-foreground">{fmtCompact(data.volume24h)}</span>
          </div>
        </div>

        <button onClick={fetchData} className="ml-auto text-muted-foreground hover:text-primary transition-colors">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
}
