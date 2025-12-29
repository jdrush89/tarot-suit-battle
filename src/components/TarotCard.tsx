import { TarotCard as TarotCardType, getCardDisplayName } from '@/lib/tarot';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface TarotCardProps {
  card: TarotCardType;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  small?: boolean;
}

const suitColors: Record<string, string> = {
  Cups: 'border-[oklch(0.55_0.2_250)]',
  Wands: 'border-[oklch(0.6_0.2_30)]',
  Pentacles: 'border-[oklch(0.65_0.18_90)]',
  Swords: 'border-[oklch(0.5_0.1_220)]',
};

const suitBgColors: Record<string, string> = {
  Cups: 'bg-[oklch(0.55_0.2_250/0.1)]',
  Wands: 'bg-[oklch(0.6_0.2_30/0.1)]',
  Pentacles: 'bg-[oklch(0.65_0.18_90/0.1)]',
  Swords: 'bg-[oklch(0.5_0.1_220/0.1)]',
};

const suitSymbols: Record<string, string> = {
  Cups: '🏆',
  Wands: '🪄',
  Pentacles: '⭐',
  Swords: '⚔️',
};

export function TarotCard({ card, onClick, disabled, selected, small }: TarotCardProps) {
  const isMajor = card.type === 'major';
  const suit = card.type === 'minor' ? card.suit : null;
  
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { y: -8, scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      className={cn(
        'relative flex flex-col items-center justify-between rounded-lg border-2 bg-card text-card-foreground shadow-lg transition-all',
        small ? 'h-20 w-14 p-1' : 'h-32 w-24 p-2',
        isMajor ? 'border-accent bg-gradient-to-b from-card to-accent/10' : suitColors[suit!],
        !isMajor && suitBgColors[suit!],
        selected && 'ring-2 ring-accent ring-offset-2 ring-offset-background',
        disabled && 'opacity-50 cursor-not-allowed',
        !disabled && 'cursor-pointer hover:shadow-xl'
      )}
    >
      {card.type === 'minor' && (
        <>
          <div className={cn('self-start font-bold', small ? 'text-xs' : 'text-sm')}>
            {card.rank === 'Ace' ? 'A' : card.rank}
          </div>
          <div className={cn(small ? 'text-lg' : 'text-2xl')}>
            {suitSymbols[card.suit]}
          </div>
          <div className={cn('self-end font-bold rotate-180', small ? 'text-xs' : 'text-sm')}>
            {card.rank === 'Ace' ? 'A' : card.rank}
          </div>
        </>
      )}
      {card.type === 'major' && (
        <>
          <div className={cn('font-bold text-accent', small ? 'text-xs' : 'text-sm')}>
            {card.number}
          </div>
          <div className={cn('text-center font-display leading-tight', small ? 'text-[8px]' : 'text-xs')}>
            {card.name}
          </div>
          <div className={cn('font-bold text-accent rotate-180', small ? 'text-xs' : 'text-sm')}>
            {card.number}
          </div>
        </>
      )}
    </motion.button>
  );
}

export function CardBack({ small }: { small?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-lg border-2 border-primary bg-gradient-to-br from-primary to-primary/70 shadow-lg',
        small ? 'h-20 w-14' : 'h-32 w-24'
      )}
    >
      <div className="text-primary-foreground font-display text-lg">✧</div>
    </div>
  );
}
