
import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const StatsCard = ({ title, value, change, trend, icon: Icon, index }) => {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-destructive" />;
      default:
        return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-black-500';
      case 'down':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.1 * index }}
  whileHover={{ y: -4 }}
  className="rounded-xl p-6 card-hover bg-[#095A8E] text-black shadow-lg"
>
  <div className="flex items-center justify-between mb-4">
    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div className="flex items-center space-x-1">
      {getTrendIcon()}
      <span className={`text-sm font-medium ${getTrendColor()}`}>
        {change}
      </span>
    </div>
  </div>

  <div>
    <h3 className="text-2xl font-bold mb-1">{value}</h3>
    <p className="text-sm opacity-80">{title}</p>
  </div>
</motion.div>
  );
};

export default StatsCard;

