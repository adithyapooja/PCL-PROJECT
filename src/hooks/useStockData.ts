import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Stock, Prediction, indianStocks as fallbackStocks } from '@/data/stocks';
import { useToast } from '@/hooks/use-toast';

interface StockPrediction {
  symbol: string;
  prediction: Prediction;
  confidence: number;
  targetPrice: number;
  reasoning: string;
}

interface LiveStockData {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  historicalPrices: number[];
}

export function useStockData() {
  const [stocks, setStocks] = useState<Stock[]>(fallbackStocks);
  const [loading, setLoading] = useState(true);
  const [predictionsLoading, setPredictionsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchPrices = useCallback(async (): Promise<LiveStockData[] | null> => {
    try {
      const { data, error: fnError } = await supabase.functions.invoke('fetch-stock-prices');
      if (fnError) throw fnError;
      if (data?.stocks) {
        return data.stocks as LiveStockData[];
      }
      return null;
    } catch (err) {
      console.error('Error fetching prices:', err);
      return null;
    }
  }, []);

  const fetchPredictions = useCallback(async (liveStocks: LiveStockData[]) => {
    try {
      setPredictionsLoading(true);
      const { data, error: fnError } = await supabase.functions.invoke('analyze-stocks', {
        body: { stocks: liveStocks },
      });
      if (fnError) throw fnError;
      if (data?.predictions) {
        return data.predictions as StockPrediction[];
      }
      return null;
    } catch (err: any) {
      console.error('Error fetching predictions:', err);
      if (err?.message?.includes('429') || err?.status === 429) {
        toast({ title: 'Rate limited', description: 'AI analysis rate limit hit. Using cached predictions.', variant: 'destructive' });
      }
      return null;
    } finally {
      setPredictionsLoading(false);
    }
  }, [toast]);

  const mergeData = useCallback((liveStocks: LiveStockData[], predictions: StockPrediction[] | null): Stock[] => {
    return liveStocks.map(ls => {
      const pred = predictions?.find(p => p.symbol === ls.symbol);
      const fallback = fallbackStocks.find(f => f.symbol === ls.symbol);
      return {
        symbol: ls.symbol,
        name: ls.name,
        sector: ls.sector,
        price: ls.price,
        change: ls.change,
        changePercent: ls.changePercent,
        volume: ls.volume,
        marketCap: ls.marketCap,
        historicalPrices: ls.historicalPrices.length > 0 ? ls.historicalPrices : (fallback?.historicalPrices || []),
        prediction: pred?.prediction || fallback?.prediction || 'HOLD',
        confidence: pred?.confidence || fallback?.confidence || 50,
        targetPrice: pred?.targetPrice || fallback?.targetPrice || ls.price,
        reasoning: pred?.reasoning || fallback?.reasoning,
      };
    });
  }, []);

  const refresh = useCallback(async (withPredictions = false) => {
    setError(null);
    const liveStocks = await fetchPrices();
    if (!liveStocks || liveStocks.length === 0) {
      setError('Could not fetch live prices. Using cached data.');
      setLoading(false);
      return;
    }

    let predictions: StockPrediction[] | null = null;
    if (withPredictions) {
      predictions = await fetchPredictions(liveStocks);
    }

    const merged = mergeData(liveStocks, predictions);
    setStocks(merged);
    setLastUpdated(new Date().toISOString());
    setLoading(false);
  }, [fetchPrices, fetchPredictions, mergeData]);

  // Initial load: fetch prices + predictions
  useEffect(() => {
    refresh(true);
  }, []);

  // Auto-refresh prices every 60 seconds
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      refresh(false); // only prices, not predictions (to avoid rate limits)
    }, 60000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [refresh]);

  const refreshPredictions = useCallback(async () => {
    const liveStocks = await fetchPrices();
    if (liveStocks) {
      const predictions = await fetchPredictions(liveStocks);
      if (predictions) {
        const merged = mergeData(liveStocks, predictions);
        setStocks(merged);
        setLastUpdated(new Date().toISOString());
      }
    }
  }, [fetchPrices, fetchPredictions, mergeData]);

  return { stocks, loading, predictionsLoading, lastUpdated, error, refresh: () => refresh(false), refreshPredictions };
}
