export type Prediction = 'BUY' | 'SELL' | 'HOLD';

export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  prediction: Prediction;
  confidence: number;
  targetPrice: number;
  historicalPrices: number[];
  reasoning?: string;
}

export const indianStocks: Stock[] = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries',
    sector: 'Energy',
    price: 2847.35,
    change: 42.15,
    changePercent: 1.50,
    volume: '12.4M',
    marketCap: '₹19.3L Cr',
    prediction: 'BUY',
    confidence: 87,
    targetPrice: 3150.00,
    historicalPrices: [2650, 2700, 2680, 2750, 2790, 2810, 2780, 2830, 2805, 2847],
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    sector: 'IT',
    price: 4125.80,
    change: -28.60,
    changePercent: -0.69,
    volume: '5.8M',
    marketCap: '₹15.1L Cr',
    prediction: 'HOLD',
    confidence: 72,
    targetPrice: 4200.00,
    historicalPrices: [4200, 4180, 4150, 4100, 4130, 4160, 4140, 4110, 4155, 4126],
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank',
    sector: 'Banking',
    price: 1678.45,
    change: 23.90,
    changePercent: 1.44,
    volume: '18.2M',
    marketCap: '₹12.8L Cr',
    prediction: 'BUY',
    confidence: 91,
    targetPrice: 1850.00,
    historicalPrices: [1580, 1600, 1620, 1610, 1640, 1660, 1650, 1670, 1655, 1678],
  },
  {
    symbol: 'INFY',
    name: 'Infosys',
    sector: 'IT',
    price: 1892.10,
    change: -15.30,
    changePercent: -0.80,
    volume: '8.9M',
    marketCap: '₹7.9L Cr',
    prediction: 'SELL',
    confidence: 78,
    targetPrice: 1720.00,
    historicalPrices: [1950, 1940, 1930, 1920, 1910, 1905, 1900, 1895, 1890, 1892],
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank',
    sector: 'Banking',
    price: 1245.60,
    change: 18.75,
    changePercent: 1.53,
    volume: '14.1M',
    marketCap: '₹8.7L Cr',
    prediction: 'BUY',
    confidence: 84,
    targetPrice: 1380.00,
    historicalPrices: [1180, 1190, 1200, 1210, 1215, 1225, 1230, 1235, 1240, 1246],
  },
  {
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel',
    sector: 'Telecom',
    price: 1567.20,
    change: 31.40,
    changePercent: 2.05,
    volume: '6.3M',
    marketCap: '₹9.4L Cr',
    prediction: 'BUY',
    confidence: 89,
    targetPrice: 1750.00,
    historicalPrices: [1450, 1470, 1490, 1500, 1510, 1520, 1535, 1550, 1560, 1567],
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    sector: 'Banking',
    price: 832.45,
    change: -8.20,
    changePercent: -0.98,
    volume: '22.5M',
    marketCap: '₹7.4L Cr',
    prediction: 'HOLD',
    confidence: 65,
    targetPrice: 850.00,
    historicalPrices: [840, 845, 838, 835, 830, 828, 835, 840, 836, 832],
  },
  {
    symbol: 'WIPRO',
    name: 'Wipro',
    sector: 'IT',
    price: 478.90,
    change: -12.45,
    changePercent: -2.53,
    volume: '9.7M',
    marketCap: '₹2.5L Cr',
    prediction: 'SELL',
    confidence: 82,
    targetPrice: 420.00,
    historicalPrices: [510, 505, 500, 498, 495, 490, 488, 485, 480, 479],
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors',
    sector: 'Auto',
    price: 985.30,
    change: 27.80,
    changePercent: 2.90,
    volume: '15.8M',
    marketCap: '₹3.6L Cr',
    prediction: 'BUY',
    confidence: 93,
    targetPrice: 1120.00,
    historicalPrices: [900, 910, 920, 930, 940, 950, 955, 965, 975, 985],
  },
  {
    symbol: 'SUNPHARMA',
    name: 'Sun Pharmaceutical',
    sector: 'Pharma',
    price: 1234.50,
    change: 5.60,
    changePercent: 0.46,
    volume: '4.2M',
    marketCap: '₹2.9L Cr',
    prediction: 'HOLD',
    confidence: 68,
    targetPrice: 1260.00,
    historicalPrices: [1220, 1225, 1230, 1228, 1232, 1235, 1230, 1233, 1236, 1235],
  },
];

export const marketIndices = [
  { name: 'NIFTY 50', value: 24578.30, change: 156.45, changePercent: 0.64 },
  { name: 'SENSEX', value: 81247.15, change: 512.80, changePercent: 0.64 },
  { name: 'BANK NIFTY', value: 51890.60, change: 387.20, changePercent: 0.75 },
  { name: 'NIFTY IT', value: 38245.90, change: -124.50, changePercent: -0.32 },
];
