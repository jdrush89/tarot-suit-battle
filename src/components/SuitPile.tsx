import { TarotCard as TarotCardType, Suit, calculatePileScore } from '@/lib/tarot';
import { TarotCard, CardBack } from './TarotCard';
import { cn } from '@/lib/utils';

interface SuitPileProps {
  suit: Suit;
  player1Cards: TarotCardType[];
  player2Cards: TarotCardType[];
  currentPlayer: 1 | 2;
}

const suitInfo: Record<Suit, { symbol: string; color: string }> = {
  Cups: { symbol: '🏆', color: 'text-[oklch(0.55_0.2_250)]' },
  Wands: { symbol: '🪄', color: 'text-[oklch(0.6_0.2_30)]' },
  Pentacles: { symbol: '⭐', color: 'text-[oklch(0.65_0.18_90)]' },
  Swords: { symbol: '⚔️', color: 'text-[oklch(0.5_0.1_220)]' },
};

export function SuitPile({ suit, player1Cards, player2Cards, currentPlayer }: SuitPileProps) {
  const { symbol, color } = suitInfo[suit];
  const p1Score = calculatePileScore(player1Cards);
  const p2Score = calculatePileScore(player2Cards);
  const difference = Math.abs(p1Score - p2Score);
  const leader = p1Score > p2Score ? 1 : p2Score > p1Score ? 2 : null;
  
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-secondary/30 p-3">
      <div className={cn('flex items-center gap-2 font-display text-lg', color)}>
        <span>{symbol}</span>
        <span>{suit}</span>
      </div>
      
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-muted-foreground">P1</span>
          <div className={cn(
            'rounded-md px-3 py-1 font-bold text-lg',
            leader === 1 ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
          )}>
            {p1Score}
          </div>
        </div>
        
        <div className="flex flex-col items-center">
          <span className="text-xs text-muted-foreground">Diff</span>
          <span className={cn(
            'font-bold',
            difference === 21 ? 'text-accent text-xl' : 'text-foreground'
          )}>
            {difference}
          </span>
        </div>
        
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-muted-foreground">P2</span>
          <div className={cn(
            'rounded-md px-3 py-1 font-bold text-lg',
            leader === 2 ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
          )}>
            {p2Score}
          </div>
        </div>
      </div>
      
      <div className="flex gap-4 mt-2">
        <div className="flex flex-col items-center gap-1">
          <div className="flex -space-x-8 min-h-[80px] items-end">
            {player1Cards.length === 0 ? (
              <div className="h-20 w-14 rounded-lg border border-dashed border-border/50" />
            ) : (
              player1Cards.slice(-3).map((card, i) => (
                <div key={card.id} style={{ zIndex: i }}>
                  <TarotCard card={card} small disabled />
                </div>
              ))
            )}
          </div>
          <span className="text-xs text-muted-foreground">{player1Cards.length} cards</span>
        </div>
        
        <div className="flex flex-col items-center gap-1">
          <div className="flex -space-x-8 min-h-[80px] items-end">
            {player2Cards.length === 0 ? (
              <div className="h-20 w-14 rounded-lg border border-dashed border-border/50" />
            ) : (
              player2Cards.slice(-3).map((card, i) => (
                <div key={card.id} style={{ zIndex: i }}>
                  <TarotCard card={card} small disabled />
                </div>
              ))
            )}
          </div>
          <span className="text-xs text-muted-foreground">{player2Cards.length} cards</span>
        </div>
      </div>
    </div>
  );
}
