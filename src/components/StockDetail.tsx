import { Stock } from '@/data/stocks';
import PredictionBadge from './PredictionBadge';
import { TrendingUp, TrendingDown, BarChart3, Target, Brain, ShoppingCart, Bookmark, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

interface StockDetailProps {
  stock: Stock;
  onTrade?: (type: 'BUY' | 'SELL') => void;
}

const StockDetail = ({ stock, onTrade }: StockDetailProps) => {
  const isPositive = stock.change >= 0;
  const upside = ((stock.targetPrice - stock.price) / stock.price) * 100;
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [inWatchlist, setInWatchlist] = useState(false);
  const [reasoningOpen, setReasoningOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('watchlist').select('id').eq('user_id', user.id).eq('stock_symbol', stock.symbol).maybeSingle()
      .then(({ data }) => setInWatchlist(!!data));
  }, [user, stock.symbol]);

  const toggleWatchlist = async () => {
    if (!user) { navigate('/auth'); return; }
    if (inWatchlist) {
      await supabase.from('watchlist').delete().eq('user_id', user.id).eq('stock_symbol', stock.symbol);
      setInWatchlist(false);
      toast({ title: 'Removed from watchlist' });
    } else {
      await supabase.from('watchlist').insert({ user_id: user.id, stock_symbol: stock.symbol });
      setInWatchlist(true);
      toast({ title: 'Added to watchlist' });
    }
  };

  const handleTrade = () => {
    if (!user) { navigate('/auth'); return; }
    onTrade?.(stock.prediction === 'SELL' ? 'SELL' : 'BUY');
  };

  return (
    <div className="glass-card p-6 space-y-6 sticky top-24">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-2xl font-bold text-foreground">{stock.symbol}</h3>
            <span className="text-xs font-mono text-muted-foreground bg-secondary px-2 py-0.5 rounded">NSE</span>
          </div>
          <p className="text-sm text-muted-foreground">{stock.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleWatchlist} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <Bookmark className={`h-4 w-4 ${inWatchlist ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
          </button>
          <PredictionBadge prediction={stock.prediction} confidence={stock.confidence} />
        </div>
      </div>

      <div>
        <p className="text-3xl font-bold font-mono text-foreground">
          ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </p>
        <div className={`flex items-center gap-1 mt-1 ${isPositive ? 'text-gain' : 'text-loss'}`}>
          {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          <span className="font-mono font-medium">
            {isPositive ? '+' : ''}₹{stock.change.toFixed(2)} ({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InfoTile icon={<BarChart3 className="h-4 w-4 text-primary" />} label="Volume" value={stock.volume} />
        <InfoTile icon={<Target className="h-4 w-4 text-primary" />} label="Market Cap" value={stock.marketCap} />
        <InfoTile icon={<Brain className="h-4 w-4 text-primary" />} label="ML Target" value={`₹${stock.targetPrice.toLocaleString('en-IN')}`} />
        <InfoTile icon={<TrendingUp className="h-4 w-4 text-primary" />} label="Upside" value={`${upside >= 0 ? '+' : ''}${upside.toFixed(1)}%`} valueClass={upside >= 0 ? 'text-gain' : 'text-loss'} />
      </div>

      <div>
        <div className="flex justify-between text-xs mb-2">
          <span className="text-muted-foreground flex items-center gap-1"><Brain className="h-3 w-3" /> Model Confidence</span>
          <span className="font-mono font-semibold text-foreground">{stock.confidence}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700 bg-primary" style={{ width: `${stock.confidence}%` }} />
        </div>
      </div>

      {/* predictAI Reasoning expandable */}
      <div className="rounded-lg border border-border/50 overflow-hidden">
        <button
          onClick={() => setReasoningOpen(o => !o)}
          className="w-full flex items-center justify-between px-4 py-3 bg-secondary/30 hover:bg-secondary/60 transition-colors text-left"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            predictAI Reasoning
          </span>
          {reasoningOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </button>
        {reasoningOpen && (
          <div className="px-4 py-3 bg-secondary/10 text-xs text-muted-foreground leading-relaxed border-t border-border/30">
            {stock.reasoning
              ? stock.reasoning
              : <span className="italic">No reasoning available. Click "AI Signals" to generate fresh predictions.</span>
            }
          </div>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Sector: <span className="text-foreground">{stock.sector}</span></p>
      </div>

      <button
        onClick={handleTrade}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity glow-primary"
      >
        <ShoppingCart className="h-4 w-4" />
        Trade {stock.symbol}
      </button>
    </div>
  );
};

const InfoTile = ({ icon, label, value, valueClass = 'text-foreground' }: { icon: React.ReactNode; label: string; value: string; valueClass?: string }) => (
  <div className="bg-secondary/50 rounded-lg p-3">
    <div className="flex items-center gap-1.5 mb-1">
      {icon}
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
    <p className={`text-sm font-semibold font-mono ${valueClass}`}>{value}</p>
  </div>
);

export default StockDetail;
