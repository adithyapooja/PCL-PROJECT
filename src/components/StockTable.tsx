import { Stock } from '@/data/stocks';
import PredictionBadge from './PredictionBadge';
import MiniChart from './MiniChart';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface StockTableProps {
  stocks: Stock[];
  onSelectStock: (stock: Stock) => void;
  selectedSymbol?: string;
}

const StockTable = ({ stocks, onSelectStock, selectedSymbol }: StockTableProps) => {
  const [filter, setFilter] = useState<'ALL' | 'BUY' | 'SELL' | 'HOLD'>('ALL');

  const filtered = filter === 'ALL' ? stocks : stocks.filter(s => s.prediction === filter);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-border/50 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">AI Predictions</h2>
          <div className="flex gap-1">
            {(['ALL', 'BUY', 'SELL', 'HOLD'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-border/30">
                <th className="text-left px-4 py-3 font-medium">Stock</th>
                <th className="text-right px-4 py-3 font-medium">Price (₹)</th>
                <th className="text-right px-4 py-3 font-medium">Change</th>
                <th className="text-center px-4 py-3 font-medium hidden md:table-cell">Trend</th>
                <th className="text-right px-4 py-3 font-medium hidden lg:table-cell">Volume</th>
                <th className="text-center px-4 py-3 font-medium">Signal</th>
                <th className="text-right px-4 py-3 font-medium hidden md:table-cell">Target (₹)</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((stock) => {
                const isPositive = stock.change >= 0;
                const isSelected = selectedSymbol === stock.symbol;
                return (
                  <tr
                    key={stock.symbol}
                    onClick={() => onSelectStock(stock)}
                    className={`border-b border-border/20 cursor-pointer transition-colors hover:bg-accent/50 ${
                      isSelected ? 'bg-accent/70' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-sm text-foreground">{stock.symbol}</p>
                        <p className="text-xs text-muted-foreground">{stock.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-medium text-foreground">
                      {stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className={`flex items-center justify-end gap-1 text-sm font-mono ${isPositive ? 'text-gain' : 'text-loss'}`}>
                        {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        <span>{isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="flex justify-center">
                        <MiniChart data={stock.historicalPrices} positive={isPositive} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm text-muted-foreground hidden lg:table-cell">
                      {stock.volume}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center items-center gap-1" onClick={e => e.stopPropagation()}>
                        <PredictionBadge prediction={stock.prediction} confidence={stock.confidence} size="sm" />
                        {stock.reasoning && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button className="text-muted-foreground hover:text-primary transition-colors">
                                <Info className="h-3.5 w-3.5" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="left" className="max-w-xs text-xs p-3">
                              <p className="font-semibold text-primary mb-1">predictAI Reasoning</p>
                              <p>{stock.reasoning}</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm text-foreground hidden md:table-cell">
                      {stock.targetPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default StockTable;
