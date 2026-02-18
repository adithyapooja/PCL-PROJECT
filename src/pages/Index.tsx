import { useState } from 'react';
import Header from '@/components/Header';
import MarketOverview from '@/components/MarketOverview';
import StockTable from '@/components/StockTable';
import StockDetail from '@/components/StockDetail';
import TopPicks from '@/components/TopPicks';
import TradeDialog from '@/components/TradeDialog';
import { Stock } from '@/data/stocks';
import { useStockData } from '@/hooks/useStockData';
import { Brain, TrendingUp, Shield, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const Index = () => {
  const { stocks, loading, predictionsLoading, lastUpdated, error, refresh, refreshPredictions } = useStockData();
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [tradeOpen, setTradeOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');

  // Auto-select first stock once loaded
  const activeStock = selectedStock && stocks.find(s => s.symbol === selectedStock.symbol) 
    ? stocks.find(s => s.symbol === selectedStock.symbol)!
    : stocks[0];

  const handleTrade = (type: 'BUY' | 'SELL') => {
    setTradeType(type);
    setTradeOpen(true);
  };

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <Header />

      <main className="container mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="glass-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Indian Market <span className="text-primary">Intelligence</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              AI-powered predictions for NSE stocks · Live prices
            </p>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground mt-1">
                Last updated: {new Date(lastUpdated).toLocaleTimeString('en-IN')}
              </p>
            )}
            {error && <p className="text-xs text-loss mt-1">{error}</p>}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={refresh} className="text-xs gap-1">
                <RefreshCw className="h-3 w-3" /> Prices
              </Button>
              <Button size="sm" variant="outline" onClick={refreshPredictions} disabled={predictionsLoading} className="text-xs gap-1">
                {predictionsLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Brain className="h-3 w-3" />}
                AI Signals
              </Button>
            </div>
            <Stat icon={<Brain className="h-4 w-4 text-primary" />} label="AI Model" value="predictAI" />
            <Stat icon={<TrendingUp className="h-4 w-4 text-gain" />} label="Data" value="Live" />
            <Stat icon={<Shield className="h-4 w-4 text-hold" />} label="Stocks" value={`${stocks.length}`} />
          </div>
        </div>

        <MarketOverview />

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <StockTable stocks={stocks} onSelectStock={setSelectedStock} selectedSymbol={activeStock?.symbol} />
            </div>
            <div className="space-y-6">
              {activeStock && <StockDetail stock={activeStock} onTrade={handleTrade} />}
              <TopPicks stocks={stocks} onSelectStock={setSelectedStock} />
            </div>
          </div>
        )}
      </main>

      <TradeDialog
        stock={activeStock}
        open={tradeOpen}
        onOpenChange={setTradeOpen}
        defaultType={tradeType}
      />
    </div>
  );
};

const Stat = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex items-center gap-2">
    {icon}
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-bold font-mono text-foreground">{value}</p>
    </div>
  </div>
);

export default Index;
