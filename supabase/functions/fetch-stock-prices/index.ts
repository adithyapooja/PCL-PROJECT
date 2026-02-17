import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const STOCK_SYMBOLS = [
  "RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK",
  "BHARTIARTL", "SBIN", "WIPRO", "TATAMOTORS", "SUNPHARMA"
];

const SECTORS: Record<string, string> = {
  RELIANCE: "Energy", TCS: "IT", HDFCBANK: "Banking", INFY: "IT",
  ICICIBANK: "Banking", BHARTIARTL: "Telecom", SBIN: "Banking",
  WIPRO: "IT", TATAMOTORS: "Auto", SUNPHARMA: "Pharma",
};

const NAMES: Record<string, string> = {
  RELIANCE: "Reliance Industries", TCS: "Tata Consultancy Services",
  HDFCBANK: "HDFC Bank", INFY: "Infosys", ICICIBANK: "ICICI Bank",
  BHARTIARTL: "Bharti Airtel", SBIN: "State Bank of India",
  WIPRO: "Wipro", TATAMOTORS: "Tata Motors", SUNPHARMA: "Sun Pharmaceutical",
};

interface StockData {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  previousClose: number;
  dayHigh: number;
  dayLow: number;
  historicalPrices: number[];
}

function formatVolume(vol: number): string {
  if (vol >= 1e7) return `${(vol / 1e6).toFixed(1)}M`;
  if (vol >= 1e5) return `${(vol / 1e3).toFixed(1)}K`;
  return vol.toString();
}

function formatMarketCap(cap: number): string {
  if (cap >= 1e12) return `₹${(cap / 1e12).toFixed(1)}L Cr`;
  if (cap >= 1e9) return `₹${(cap / 1e7).toFixed(0)} Cr`;
  return `₹${cap.toLocaleString()}`;
}

async function fetchStockData(symbol: string): Promise<StockData | null> {
  try {
    const yahooSymbol = `${symbol}.NS`;
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?range=1mo&interval=1d&includePrePost=false`;
    
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      console.error(`Failed to fetch ${symbol}: ${response.status}`);
      return null;
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];
    if (!result) return null;

    const meta = result.meta;
    const quotes = result.indicators?.quote?.[0];
    const closePrices = quotes?.close?.filter((p: number | null) => p !== null) || [];
    
    const price = meta.regularMarketPrice || closePrices[closePrices.length - 1] || 0;
    const previousClose = meta.chartPreviousClose || meta.previousClose || price;
    const change = price - previousClose;
    const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;
    const volume = meta.regularMarketVolume || 0;
    const marketCap = meta.marketCap || 0;
    
    // Get last 10 closing prices for mini chart
    const historicalPrices = closePrices.slice(-10).map((p: number) => Math.round(p * 100) / 100);
    
    const dayHigh = meta.regularMarketDayHigh || Math.max(...closePrices.slice(-1));
    const dayLow = meta.regularMarketDayLow || Math.min(...closePrices.slice(-1));

    return {
      symbol,
      name: NAMES[symbol] || symbol,
      sector: SECTORS[symbol] || "Unknown",
      price: Math.round(price * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100,
      volume: formatVolume(volume),
      marketCap: formatMarketCap(marketCap),
      previousClose: Math.round(previousClose * 100) / 100,
      dayHigh: Math.round(dayHigh * 100) / 100,
      dayLow: Math.round(dayLow * 100) / 100,
      historicalPrices,
    };
  } catch (err) {
    console.error(`Error fetching ${symbol}:`, err);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const results = await Promise.allSettled(
      STOCK_SYMBOLS.map(s => fetchStockData(s))
    );

    const stocks = results
      .map(r => r.status === "fulfilled" ? r.value : null)
      .filter(Boolean);

    return new Response(JSON.stringify({ stocks, fetchedAt: new Date().toISOString() }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch stock data" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
