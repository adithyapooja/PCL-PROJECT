import { useState } from 'react';
import { Stock } from '@/data/stocks';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShoppingCart, TrendingDown, Brain, CheckCircle } from 'lucide-react';

interface TradeDialogProps {
  stock: Stock | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: 'BUY' | 'SELL';
}

const TradeDialog = ({ stock, open, onOpenChange, defaultType = 'BUY' }: TradeDialogProps) => {
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>(defaultType);
  const [quantity, setQuantity] = useState('1');
  const [step, setStep] = useState<'form' | 'confirm' | 'success'>('form');
  const { user } = useAuth();
  const { toast } = useToast();

  if (!stock) return null;

  const qty = parseInt(quantity) || 0;
  const total = qty * stock.price;

  const handleTrade = async () => {
    if (!user) {
      toast({ title: 'Please sign in', description: 'You need to be logged in to trade.', variant: 'destructive' });
      return;
    }
    if (qty <= 0) return;

    const { error } = await supabase.from('portfolio_trades').insert({
      user_id: user.id,
      stock_symbol: stock.symbol,
      quantity: qty,
      price: stock.price,
      trade_type: tradeType,
    });

    if (error) {
      toast({ title: 'Trade failed', description: error.message, variant: 'destructive' });
    } else {
      setStep('success');
    }
  };

  const handleClose = () => {
    setStep('form');
    setQuantity('1');
    onOpenChange(false);
  };

  const predictionMatch = 
    (tradeType === 'BUY' && stock.prediction === 'BUY') ||
    (tradeType === 'SELL' && stock.prediction === 'SELL');

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-card border-border/50 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {step === 'success' ? 'Trade Executed' : `Trade ${stock.symbol}`}
          </DialogTitle>
        </DialogHeader>

        {step === 'success' ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="p-4 rounded-full bg-primary/10">
              <CheckCircle className="h-10 w-10 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">
                {tradeType === 'BUY' ? 'Bought' : 'Sold'} {qty} shares of {stock.symbol}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                at ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })} per share
              </p>
              <p className="text-lg font-mono font-bold text-primary mt-2">
                Total: ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground mt-3">
                (This is a simulated trade for demo purposes)
              </p>
            </div>
            <Button onClick={handleClose} className="w-full mt-2">Done</Button>
          </div>
        ) : step === 'confirm' ? (
          <div className="space-y-4 py-2">
            <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Action</span>
                <span className={`font-semibold ${tradeType === 'BUY' ? 'text-gain' : 'text-loss'}`}>{tradeType}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Stock</span>
                <span className="text-foreground font-semibold">{stock.symbol}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Quantity</span>
                <span className="text-foreground font-mono">{qty}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Price</span>
                <span className="text-foreground font-mono">₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="border-t border-border/50 pt-2 flex justify-between">
                <span className="text-muted-foreground font-medium">Total</span>
                <span className="text-foreground font-mono font-bold">₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            {predictionMatch && (
              <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 p-2 rounded-lg">
                <Brain className="h-4 w-4" />
                <span>This trade aligns with ML prediction ({stock.confidence}% confidence)</span>
              </div>
            )}
            {!predictionMatch && (
              <div className="flex items-center gap-2 text-xs text-hold bg-hold/10 p-2 rounded-lg">
                <Brain className="h-4 w-4" />
                <span>ML model suggests {stock.prediction} instead ({stock.confidence}% confidence)</span>
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('form')} className="flex-1">Back</Button>
              <Button onClick={handleTrade} className="flex-1 glow-primary">Confirm {tradeType}</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="flex gap-2">
              <Button
                variant={tradeType === 'BUY' ? 'default' : 'outline'}
                onClick={() => setTradeType('BUY')}
                className="flex-1"
              >
                <ShoppingCart className="h-4 w-4 mr-1" /> Buy
              </Button>
              <Button
                variant={tradeType === 'SELL' ? 'default' : 'outline'}
                onClick={() => setTradeType('SELL')}
                className="flex-1"
              >
                <TrendingDown className="h-4 w-4 mr-1" /> Sell
              </Button>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">Current Price</p>
              <p className="text-2xl font-bold font-mono text-foreground">
                ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">Quantity</p>
              <Input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="bg-secondary border-border/50 font-mono"
              />
            </div>

            {qty > 0 && (
              <div className="flex justify-between text-sm bg-secondary/50 p-3 rounded-lg">
                <span className="text-muted-foreground">Estimated Total</span>
                <span className="font-mono font-bold text-foreground">₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            )}

            <Button onClick={() => setStep('confirm')} className="w-full glow-primary" disabled={qty <= 0}>
              Review Order
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TradeDialog;
