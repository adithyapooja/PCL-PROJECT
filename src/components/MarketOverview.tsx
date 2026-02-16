import { TrendingUp, TrendingDown } from 'lucide-react';
import { marketIndices } from '@/data/stocks';

const MarketOverview = () => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {marketIndices.map((index) => {
        const isPositive = index.change >= 0;
        return (
          <div
            key={index.name}
            className="glass-card p-4 hover:border-primary/30 transition-all duration-300 group"
          >
            <p className="text-xs font-medium text-muted-foreground mb-1">{index.name}</p>
            <p className="text-xl font-bold font-mono tracking-tight text-foreground">
              {index.value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <div className={`flex items-center gap-1 mt-1 ${isPositive ? 'text-gain' : 'text-loss'}`}>
              {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span className="text-sm font-mono font-medium">
                {isPositive ? '+' : ''}{index.change.toFixed(2)} ({isPositive ? '+' : ''}{index.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MarketOverview;
