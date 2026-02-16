import { useState } from 'react';
import Header from '@/components/Header';
import MarketOverview from '@/components/MarketOverview';
import StockTable from '@/components/StockTable';
import StockDetail from '@/components/StockDetail';
import TopPicks from '@/components/TopPicks';
import TradeDialog from '@/components/TradeDialog';
import { Stock, indianStocks } from '@/data/stocks';
import { Brain, TrendingUp, Shield } from 'lucide-react';

const Index = () => {
  const [selectedStock, setSelectedStock] = useState<Stock>(indianStocks[0]);
  const [tradeOpen, setTradeOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');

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
              ML-powered predictions for NSE & BSE stocks · Updated in real-time
            </p>
          </div>
          <div className="flex gap-4">
            <Stat icon={<Brain className="h-4 w-4 text-primary" />} label="Models Active" value="12" />
            <Stat icon={<TrendingUp className="h-4 w-4 text-gain" />} label="Accuracy" value="84.2%" />
            <Stat icon={<Shield className="h-4 w-4 text-hold" />} label="Stocks Tracked" value="150+" />
          </div>
        </div>

        <MarketOverview />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <StockTable onSelectStock={setSelectedStock} selectedSymbol={selectedStock?.symbol} />
          </div>
          <div className="space-y-6">
            <StockDetail stock={selectedStock} onTrade={handleTrade} />
            <TopPicks onSelectStock={setSelectedStock} />
          </div>
        </div>
      </main>

      <TradeDialog
        stock={selectedStock}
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
