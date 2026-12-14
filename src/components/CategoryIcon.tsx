import React from 'react';
import {
  BookOpen,
  Car,
  HeartPulse,
  Home,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';

interface CategoryIconProps {
  iconKey: string;
  size?: number;
  color?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  iconKey,
  size = 18,
  color = 'currentColor',
}) => {
  const props = { size, strokeWidth: 1.65, color };
  switch (iconKey) {
    case 'utensils':
      return <Utensils {...props} />;
    case 'shopping-bag':
      return <ShoppingBag {...props} />;
    case 'car':
      return <Car {...props} />;
    case 'home':
      return <Home {...props} />;
    case 'heart-pulse':
      return <HeartPulse {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'book-open':
      return <BookOpen {...props} />;
    case 'wallet':
      return <Wallet {...props} />;
    default:
      return <Sparkles {...props} />;
  }
};
