import { MinorArcanaCard, Suit, calculatePileScore, isPileProtected, isSuitBlocked, GameState, RuleSet, getSuitLeader } from '@/lib/tarot';
import { TarotCard } from './TarotCard';
import { cn } from '@/lib/utils';
import { Shield, Prohibit } from '@phosphor-icons/react';

interface SuitPileProps {
  suit: Suit;
  player1Cards: MinorArcanaCard[];
  player2Cards: MinorArcanaCard[];
  currentPlayer: 1 | 2;
  gameState: GameState;
  targetToWin: number;
  ruleSet?: RuleSet;
}

const suitInfo: Record<Suit, { symbol: string; color: string; bonus: string }> = {
  Cups: { symbol: '🏆', color: 'text-[oklch(0.55_0.2_250)]', bonus: '+1 Draw' },
  Wands: { symbol: '🪄', color: 'text-[oklch(0.6_0.2_30)]', bonus: '-1 Target' },
  Pentacles: { symbol: '⭐', color: 'text-[oklch(0.65_0.18_90)]', bonus: 'Free Major' },
  Swords: { symbol: '⚔️', color: 'text-[oklch(0.5_0.1_220)]', bonus: '+1 Play' },
};

export function SuitPile({ suit, player1Cards, player2Cards, gameState, targetToWin, ruleSet = 'apprentice' }: SuitPileProps) {
  const { symbol, color, bonus } = suitInfo[suit];
  const p1Score = calculatePileScore(player1Cards);
  const p2Score = calculatePileScore(player2Cards);
  const difference = Math.abs(p1Score - p2Score);
  const leader = p1Score > p2Score ? 1 : p2Score > p1Score ? 2 : null;
  
  const p1Protected = isPileProtected(gameState, suit, 1);
  const p2Protected = isPileProtected(gameState, suit, 2);
  const suitBlocked = isSuitBlocked(gameState, suit);
  const suitLeader = getSuitLeader(gameState, suit);
  
  return (
    <div className={cn(
      "flex flex-col items-center gap-2 rounded-xl border border-border bg-secondary/30 p-3 relative",
      suitBlocked && "opacity-60 border-destructive"
    )}>
      {suitBlocked && (
        <div className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1">
          <Prohibit size={16} weight="bold" />
        </div>
      )}
      
      <div className={cn('flex items-center gap-2 font-display text-lg', color)}>
        <span>{symbol}</span>
        <span>{suit}</span>
        {suitBlocked && (
          <span className="text-xs text-destructive">({gameState.blockedSuit?.turnsRemaining})</span>
        )}
      </div>
      
      {ruleSet === 'wizard' && (
        <div className={cn(
          'text-[10px] px-2 py-0.5 rounded-full',
          suitLeader ? 'bg-accent/30 text-accent-foreground' : 'bg-muted/50 text-muted-foreground'
        )}>
          {suitLeader 
            ? `P${suitLeader}: ${bonus}` 
            : `${bonus} (need 21+)`}
        </div>
      )}
      
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex flex-col items-center gap-1 relative">
          {p1Protected && (
            <Shield size={16} className="absolute -top-1 -right-1 text-accent" weight="fill" />
          )}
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
            difference === targetToWin ? 'text-accent text-xl' : 'text-foreground'
          )}>
            {difference}
          </span>
          <span className="text-[10px] text-muted-foreground">/ {targetToWin}</span>
        </div>
        
        <div className="flex flex-col items-center gap-1 relative">
          {p2Protected && (
            <Shield size={16} className="absolute -top-1 -left-1 text-accent" weight="fill" />
          )}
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
          <div className="flex -space-x-8 min-h-[96px] items-end">
            {player1Cards.length === 0 ? (
              <div className="h-24 w-16 rounded-lg border border-dashed border-border/50" />
            ) : (
              player1Cards.slice(-3).map((card, i) => (
                <div key={card.id} style={{ zIndex: i }}>
                  <TarotCard card={card} small disabled ruleSet={ruleSet} />
                </div>
              ))
            )}
          </div>
          <span className="text-xs text-muted-foreground">{player1Cards.length} cards</span>
        </div>
        
        <div className="flex flex-col items-center gap-1">
          <div className="flex -space-x-8 min-h-[96px] items-end">
            {player2Cards.length === 0 ? (
              <div className="h-24 w-16 rounded-lg border border-dashed border-border/50" />
            ) : (
              player2Cards.slice(-3).map((card, i) => (
                <div key={card.id} style={{ zIndex: i }}>
                  <TarotCard card={card} small disabled ruleSet={ruleSet} />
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
