import { useState, useEffect, useMemo } from 'react';
import { getBitcoinPriceHistory } from '@/lib/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3 } from 'lucide-react';

const PERIODS = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1A', days: 365 },
];

export default function PriceChart() {
  const [prices, setPrices] = useState<Array<[number, number]>>([]);
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getBitcoinPriceHistory(period)
      .then(data => setPrices(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [period]);

  const chartData = useMemo(() => {
    const step = Math.max(1, Math.floor(prices.length / 120));
    return prices
      .filter((_, i) => i % step === 0)
      .map(([timestamp, price]) => ({
        date: new Date(timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        price,
      }));
  }, [prices]);

  const isPositive = chartData.length >= 2 && chartData[chartData.length - 1].price >= chartData[0].price;
  const color = isPositive ? 'oklch(0.85 0.25 155)' : 'oklch(0.65 0.25 15)';

  return (
    <div className="terminal-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-primary/15 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">Gráfico de Preço</h3>
        </div>
        <div className="flex gap-1">
          {PERIODS.map(p => (
            <button
              key={p.days}
              onClick={() => setPeriod(p.days)}
              className={`px-3 py-1 text-xs font-mono rounded transition-colors ${
                period === p.days
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-[250px] loading-shimmer rounded" />
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fill: 'oklch(0.6 0.02 260)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: 'oklch(0.25 0.03 260)' }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: 'oklch(0.6 0.02 260)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
              width={55}
            />
            <Tooltip
              contentStyle={{
                background: 'oklch(0.14 0.02 260)',
                border: '1px solid oklch(0.25 0.03 260)',
                borderRadius: '8px',
                fontFamily: 'JetBrains Mono',
                fontSize: '12px',
                color: 'oklch(0.9 0.01 210)',
              }}
              formatter={(value: number) => [`$${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 'Preço']}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={color}
              strokeWidth={2}
              fill="url(#priceGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
