import { Prediction } from '@/data/stocks';
import { ArrowUpCircle, ArrowDownCircle, MinusCircle } from 'lucide-react';

interface PredictionBadgeProps {
  prediction: Prediction;
  confidence: number;
  size?: 'sm' | 'md';
}

const config = {
  BUY: {
    icon: ArrowUpCircle,
    bgClass: 'bg-gain/10',
    textClass: 'text-gain',
    label: 'BUY',
  },
  SELL: {
    icon: ArrowDownCircle,
    bgClass: 'bg-loss/10',
    textClass: 'text-loss',
    label: 'SELL',
  },
  HOLD: {
    icon: MinusCircle,
    bgClass: 'bg-hold/10',
    textClass: 'text-hold',
    label: 'HOLD',
  },
};

const PredictionBadge = ({ prediction, confidence, size = 'md' }: PredictionBadgeProps) => {
  const { icon: Icon, bgClass, textClass, label } = config[prediction];
  const sizeClasses = size === 'sm' ? 'px-2 py-1 text-xs gap-1' : 'px-3 py-1.5 text-sm gap-1.5';

  return (
    <div className={`inline-flex items-center rounded-full font-semibold ${bgClass} ${textClass} ${sizeClasses}`}>
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      <span>{label}</span>
      <span className="opacity-70 font-mono">{confidence}%</span>
    </div>
  );
};

export default PredictionBadge;
