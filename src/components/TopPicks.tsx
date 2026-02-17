import { Stock } from '@/data/stocks';
import PredictionBadge from './PredictionBadge';
import { Sparkles } from 'lucide-react';

interface TopPicksProps {
  stocks: Stock[];
  onSelectStock: (stock: Stock) => void;
}

const TopPicks = ({ stocks, onSelectStock }: TopPicksProps) => {
  const topBuys = stocks
    .filter(s => s.prediction === 'BUY')
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-4 w-4 text-primary" />
        <h3 className="font-semibold text-foreground text-sm">Top AI Picks Today</h3>
      </div>
      <div className="space-y-3">
        {topBuys.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No BUY signals currently</p>
        ) : (
          topBuys.map((stock) => (
            <div
              key={stock.symbol}
              onClick={() => onSelectStock(stock)}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/60 cursor-pointer transition-colors"
            >
              <div>
                <p className="font-semibold text-sm text-foreground">{stock.symbol}</p>
                <p className="text-xs text-muted-foreground">₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="text-right flex flex-col items-end gap-1">
                <PredictionBadge prediction={stock.prediction} confidence={stock.confidence} size="sm" />
                <span className="text-xs font-mono text-gain">
                  Target: ₹{stock.targetPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TopPicks;
