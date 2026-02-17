import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface StockInput {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  sector: string;
  historicalPrices: number[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { stocks } = await req.json() as { stocks: StockInput[] };

    if (!stocks || stocks.length === 0) {
      return new Response(JSON.stringify({ error: "No stocks provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const stockSummary = stocks.map(s => {
      const prices = s.historicalPrices;
      const trend = prices.length >= 2 
        ? ((prices[prices.length - 1] - prices[0]) / prices[0] * 100).toFixed(2)
        : "0";
      return `${s.symbol} (${s.sector}): ₹${s.price}, change today: ${s.changePercent}%, 1-month trend: ${trend}%, volume: ${s.volume}, recent prices: [${prices.join(', ')}]`;
    }).join('\n');

    const systemPrompt = `You are an expert Indian stock market analyst AI. Analyze the provided NSE stocks and generate trading signals.

For each stock, evaluate:
1. Price momentum (recent trend direction and strength)
2. Volume activity
3. Sector performance
4. Technical patterns from historical prices

Return your analysis using the suggest_predictions tool. Each prediction must include:
- symbol: the stock ticker
- prediction: BUY, SELL, or HOLD
- confidence: 50-99 (your confidence percentage)
- targetPrice: realistic target price based on analysis
- reasoning: brief 1-sentence reason`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Analyze these Indian stocks and provide BUY/SELL/HOLD signals:\n\n${stockSummary}` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "suggest_predictions",
              description: "Return trading predictions for the analyzed stocks",
              parameters: {
                type: "object",
                properties: {
                  predictions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        symbol: { type: "string" },
                        prediction: { type: "string", enum: ["BUY", "SELL", "HOLD"] },
                        confidence: { type: "number", minimum: 50, maximum: 99 },
                        targetPrice: { type: "number" },
                        reasoning: { type: "string" },
                      },
                      required: ["symbol", "prediction", "confidence", "targetPrice", "reasoning"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["predictions"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "suggest_predictions" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiData = await response.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall) {
      throw new Error("No tool call in AI response");
    }

    const predictions = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ 
      predictions: predictions.predictions,
      analyzedAt: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error analyzing stocks:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
