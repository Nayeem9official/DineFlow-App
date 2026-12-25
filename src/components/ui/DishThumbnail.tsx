import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { MenuItem } from '../../types/dineflow';

const TONE_CLASSES: Record<MenuItem['accentTone'], string> = {
  forest: 'from-[#223828] to-[#17261c] text-[#9ed3b0]',
  amber: 'from-[#42321e] to-[#261d12] text-[#e5be82]',
  sage: 'from-[#2b3a2e] to-[#1b261d] text-[#b4d6bc]',
  espresso: 'from-[#3a281e] to-[#211711] text-[#d9b296]',
  terracotta: 'from-[#442920] to-[#271813] text-[#e3a78c]',
  slate: 'from-[#253036] to-[#171f23] text-[#a7c2d1]',
};

interface DishThumbnailProps {
  item: Pick<MenuItem, 'name' | 'image' | 'accentTone' | 'category'>;
  className?: string;
  compact?: boolean;
}

export function DishThumbnail({ item, className = '', compact = false }: DishThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (item.image && !failed) {
    return (
      <img
        src={item.image}
        alt={item.name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center bg-gradient-to-br ${TONE_CLASSES[item.accentTone]} ${className}`}
      aria-label={item.name}
    >
      <UtensilsCrossed className={compact ? 'w-4 h-4 opacity-80' : 'w-8 h-8 opacity-80 mb-2'} strokeWidth={1.6} />
      {!compact && (
        <span className="text-[11px] font-medium tracking-wide opacity-80 px-3 text-center line-clamp-1">
          {item.category}
        </span>
      )}
    </div>
  );
}
