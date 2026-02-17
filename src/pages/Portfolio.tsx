import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Stock } from '@/data/stocks';
import { useStockData } from '@/hooks/useStockData';
import Header from '@/components/Header';
import TradeDialog from '@/components/TradeDialog';
import { Bookmark, BookmarkCheck, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface WatchlistItem {
  id: string;
  stock_symbol: string;
}

interface Trade {
  id: string;
  stock_symbol: string;
  quantity: number;
  price: number;
  trade_type: string;
  trade_at: string;
}

const Portfolio = () => {
  const { user } = useAuth();
  const { stocks: liveStocks } = useStockData();
  const { toast } = useToast();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [tradeStock, setTradeStock] = useState<Stock | null>(null);
  const [tradeOpen, setTradeOpen] = useState(false);
  const [tab, setTab] = useState<'watchlist' | 'trades' | 'holdings'>('watchlist');

  const fetchData = async () => {
    if (!user) return;
    const [wl, tr] = await Promise.all([
      supabase.from('watchlist').select('*').eq('user_id', user.id),
      supabase.from('portfolio_trades').select('*').eq('user_id', user.id).order('trade_at', { ascending: false }),
    ]);
    if (wl.data) setWatchlist(wl.data);
    if (tr.data) setTrades(tr.data);
  };

  useEffect(() => { fetchData(); }, [user]);

  const removeFromWatchlist = async (id: string) => {
    await supabase.from('watchlist').delete().eq('id', id);
    setWatchlist(prev => prev.filter(w => w.id !== id));
    toast({ title: 'Removed from watchlist' });
  };

  const getStockData = (symbol: string) => liveStocks.find(s => s.symbol === symbol);

  // Compute holdings from trades
  const holdings = trades.reduce<Record<string, { qty: number; avgPrice: number; totalInvested: number }>>((acc, t) => {
    if (!acc[t.stock_symbol]) acc[t.stock_symbol] = { qty: 0, avgPrice: 0, totalInvested: 0 };
    const h = acc[t.stock_symbol];
    if (t.trade_type === 'BUY') {
      h.totalInvested += t.quantity * t.price;
      h.qty += t.quantity;
      h.avgPrice = h.qty > 0 ? h.totalInvested / h.qty : 0;
    } else {
      h.qty -= t.quantity;
      if (h.qty <= 0) { h.qty = 0; h.totalInvested = 0; h.avgPrice = 0; }
      else { h.totalInvested = h.avgPrice * h.qty; }
    }
    return acc;
  }, {});

  const activeHoldings = Object.entries(holdings).filter(([, h]) => h.qty > 0);

  const totalValue = activeHoldings.reduce((sum, [sym, h]) => {
    const stock = getStockData(sym);
    return sum + (stock ? stock.price * h.qty : 0);
  }, 0);

  const totalInvested = activeHoldings.reduce((sum, [, h]) => sum + h.totalInvested, 0);
  const totalPnl = totalValue - totalInvested;

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Portfolio summary */}
        <div className="glass-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Portfolio Value</p>
            <p className="text-2xl font-bold font-mono text-foreground">₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Invested</p>
            <p className="text-2xl font-bold font-mono text-foreground">₹{totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">P&L</p>
            <p className={`text-2xl font-bold font-mono ${totalPnl >= 0 ? 'text-gain' : 'text-loss'}`}>
              {totalPnl >= 0 ? '+' : ''}₹{totalPnl.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1">
          {(['watchlist', 'holdings', 'trades'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors capitalize ${
                tab === t ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'watchlist' && (
          <div className="glass-card overflow-hidden">
            {watchlist.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <BookmarkCheck className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>Your watchlist is empty. Add stocks from the market page.</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-muted-foreground border-b border-border/30">
                    <th className="text-left px-4 py-3">Stock</th>
                    <th className="text-right px-4 py-3">Price</th>
                    <th className="text-right px-4 py-3">Change</th>
                    <th className="text-center px-4 py-3">Signal</th>
                    <th className="text-right px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {watchlist.map(w => {
                    const stock = getStockData(w.stock_symbol);
                    if (!stock) return null;
                    const isPos = stock.change >= 0;
                    return (
                      <tr key={w.id} className="border-b border-border/20">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-sm text-foreground">{stock.symbol}</p>
                          <p className="text-xs text-muted-foreground">{stock.name}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm text-foreground">
                          ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className={`font-mono text-sm ${isPos ? 'text-gain' : 'text-loss'}`}>
                            {isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                            stock.prediction === 'BUY' ? 'bg-gain/10 text-gain' :
                            stock.prediction === 'SELL' ? 'bg-loss/10 text-loss' : 'bg-hold/10 text-hold'
                          }`}>{stock.prediction}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => { setTradeStock(stock); setTradeOpen(true); }}>
                              Trade
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => removeFromWatchlist(w.id)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'holdings' && (
          <div className="glass-card overflow-hidden">
            {activeHoldings.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>No holdings yet. Start trading to build your portfolio.</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-muted-foreground border-b border-border/30">
                    <th className="text-left px-4 py-3">Stock</th>
                    <th className="text-right px-4 py-3">Qty</th>
                    <th className="text-right px-4 py-3">Avg Price</th>
                    <th className="text-right px-4 py-3">Current</th>
                    <th className="text-right px-4 py-3">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {activeHoldings.map(([sym, h]) => {
                    const stock = getStockData(sym);
                    if (!stock) return null;
                    const pnl = (stock.price - h.avgPrice) * h.qty;
                    return (
                      <tr key={sym} className="border-b border-border/20">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-sm text-foreground">{sym}</p>
                          <p className="text-xs text-muted-foreground">{stock.name}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm text-foreground">{h.qty}</td>
                        <td className="px-4 py-3 text-right font-mono text-sm text-foreground">₹{h.avgPrice.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right font-mono text-sm text-foreground">₹{stock.price.toFixed(2)}</td>
                        <td className={`px-4 py-3 text-right font-mono text-sm font-bold ${pnl >= 0 ? 'text-gain' : 'text-loss'}`}>
                          {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'trades' && (
          <div className="glass-card overflow-hidden">
            {trades.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <TrendingDown className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>No trades yet.</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-muted-foreground border-b border-border/30">
                    <th className="text-left px-4 py-3">Date</th>
                    <th className="text-left px-4 py-3">Stock</th>
                    <th className="text-center px-4 py-3">Type</th>
                    <th className="text-right px-4 py-3">Qty</th>
                    <th className="text-right px-4 py-3">Price</th>
                    <th className="text-right px-4 py-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map(t => (
                    <tr key={t.id} className="border-b border-border/20">
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        {new Date(t.trade_at).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3 font-semibold text-sm text-foreground">{t.stock_symbol}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                          t.trade_type === 'BUY' ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'
                        }`}>{t.trade_type}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-foreground">{t.quantity}</td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-foreground">₹{Number(t.price).toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-bold text-foreground">₹{(t.quantity * Number(t.price)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
      <TradeDialog stock={tradeStock} open={tradeOpen} onOpenChange={setTradeOpen} />
    </div>
  );
};

export default Portfolio;
