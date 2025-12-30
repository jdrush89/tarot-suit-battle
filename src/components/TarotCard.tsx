import { TarotCard as TarotCardType, MinorArcanaCard, isCourtCard, MAJOR_ARCANA_EFFECTS_APPRENTICE, MAJOR_ARCANA_EFFECTS_WIZARD, COURT_CARD_EFFECTS, MINOR_ARCANA_EFFECTS_WIZARD, RuleSet } from '@/lib/tarot';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { ArrowsClockwise, Minus, Plus, Shield, Star } from '@phosphor-icons/react';
import { MAJOR_ARCANA_ICONS } from './MajorArcanaIcons';
import { COURT_CARD_ICONS } from './CourtCardIcons';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

const MINOR_ARCANA_DESCRIPTIONS: Record<string, string> = {
  'Ace': 'The beginning of new potential',
  '2': 'Balance and duality',
  '3': 'Growth and expansion',
  '4': 'Stability and foundation',
  '5': 'Challenge and change',
  '6': 'Harmony and cooperation',
  '7': 'Reflection and assessment',
  '8': 'Movement and progress',
  '9': 'Culmination and attainment',
  '10': 'Completion and fulfillment',
};

interface TarotCardProps {
  card: TarotCardType;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  small?: boolean;
  showEffect?: boolean;
  isProtecting?: boolean;
  enableHoverPreview?: boolean;
  inPile?: boolean;
  ruleSet?: RuleSet;
  isPersistent?: boolean;
}

const suitColors: Record<string, string> = {
  Cups: 'border-[oklch(0.55_0.2_250)]',
  Wands: 'border-[oklch(0.6_0.2_30)]',
  Pentacles: 'border-[oklch(0.65_0.18_90)]',
  Swords: 'border-[oklch(0.5_0.1_220)]',
};

const suitBgColors: Record<string, string> = {
  Cups: 'bg-[oklch(0.92_0.05_250)]',
  Wands: 'bg-[oklch(0.92_0.05_30)]',
  Pentacles: 'bg-[oklch(0.92_0.05_90)]',
  Swords: 'bg-[oklch(0.92_0.05_220)]',
};

const suitSymbols: Record<string, string> = {
  Cups: '🏆',
  Wands: '🪄',
  Pentacles: '⭐',
  Swords: '⚔️',
};

const suitColorValues: Record<string, string> = {
  Cups: 'oklch(0.55 0.2 250)',
  Wands: 'oklch(0.6 0.2 30)',
  Pentacles: 'oklch(0.65 0.18 90)',
  Swords: 'oklch(0.5 0.1 220)',
};

function getMinorCardDisplay(card: MinorArcanaCard): string {
  if (card.rank === 'Ace') return 'A';
  if (isCourtCard(card)) return card.rank.charAt(0);
  return card.rank;
}

export function TarotCard({ card, onClick, disabled, selected, small, showEffect, isProtecting, enableHoverPreview = true, inPile, ruleSet = 'apprentice', isPersistent }: TarotCardProps) {
  const isMajor = card.type === 'major';
  const suit = card.type === 'minor' ? (card.changedSuit || card.suit) : null;
  const originalSuit = card.type === 'minor' ? card.suit : null;
  const hasChangedSuit = card.type === 'minor' && card.changedSuit && card.changedSuit !== card.suit;
  const isInNonMatchingPile = card.type === 'minor' && card.inNonMatchingPile;
  
  const getMajorEffect = (num: number) => {
    return ruleSet === 'wizard' ? MAJOR_ARCANA_EFFECTS_WIZARD[num] : MAJOR_ARCANA_EFFECTS_APPRENTICE[num];
  };
  
  const getMinorWizardEffect = (rank: string) => {
    return ruleSet === 'wizard' ? MINOR_ARCANA_EFFECTS_WIZARD[rank] : null;
  };
  
  const getMinorDescription = (rank: string) => {
    if (ruleSet === 'wizard' && MINOR_ARCANA_EFFECTS_WIZARD[rank]) {
      return MINOR_ARCANA_EFFECTS_WIZARD[rank];
    }
    return MINOR_ARCANA_DESCRIPTIONS[rank] || null;
  };
  
  const cardElement = (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { y: -8, scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      className={cn(
        'relative flex flex-col items-center justify-between rounded-lg border-2 bg-card text-card-foreground shadow-lg transition-all',
        small ? 'h-24 w-16 p-1' : 'h-48 w-32 p-3',
        isMajor ? 'border-accent bg-card' : suitColors[suit!],
        !isMajor && suitBgColors[suit!],
        selected && 'ring-2 ring-accent ring-offset-2 ring-offset-background',
        disabled && !small && !inPile && 'opacity-50 cursor-not-allowed',
        disabled && (small || inPile) && 'cursor-not-allowed',
        !disabled && 'cursor-pointer hover:shadow-xl'
      )}
    >
      {card.type === 'minor' && (
        <>
          <div className={cn('self-start font-bold flex items-center gap-0.5 text-card-foreground', small ? 'text-xs' : 'text-base')}>
            {getMinorCardDisplay(card)}
            {card.halved && <Minus size={small ? 8 : 12} className="text-destructive" />}
            {card.doubled && <Plus size={small ? 8 : 12} className="text-accent" />}
            {isInNonMatchingPile && <span className="text-[8px] text-muted-foreground ml-0.5">½</span>}
            {card.increasedValue && <span className="text-[8px] text-accent ml-0.5">+{card.increasedValue}</span>}
            {card.wandsReduction && <span className={cn("text-destructive ml-0.5", small ? "text-[8px]" : "text-[10px]")}>-{card.wandsReduction}</span>}
          </div>
          
          <div className="flex flex-col items-center">
            {isCourtCard(card) ? (
              (() => {
                const CourtIcon = COURT_CARD_ICONS[card.rank];
                return CourtIcon ? <CourtIcon size={small ? 24 : 48} suitColor={suitColorValues[suit!]} /> : null;
              })()
            ) : (
              <div className={cn(small ? 'text-xl' : 'text-3xl')}>
                {suitSymbols[suit!]}
              </div>
            )}
            {isCourtCard(card) && !small && (
              <>
                <div className="text-xs text-card-foreground/90 font-medium">{card.rank}</div>
                {showEffect && (
                  <div className="text-[9px] text-card-foreground text-center leading-tight mt-1">
                    {COURT_CARD_EFFECTS[card.rank]}
                  </div>
                )}
              </>
            )}
            {!isCourtCard(card) && showEffect && !small && getMinorDescription(card.rank) && (
              <div className="text-[9px] text-card-foreground text-center leading-tight mt-1">
                {getMinorDescription(card.rank)}
              </div>
            )}
            {hasChangedSuit && !small && (
              <div className="text-xs text-accent flex items-center gap-0.5">
                <ArrowsClockwise size={12} />
                {suitSymbols[originalSuit!]}→{suitSymbols[suit!]}
              </div>
            )}
          </div>
          
          {isProtecting && (
            <div className="absolute top-1 right-1">
              <Shield size={small ? 12 : 16} className="text-accent" weight="fill" />
            </div>
          )}
          
          <div className={cn('self-end font-bold rotate-180 text-card-foreground', small ? 'text-xs' : 'text-base')}>
            {getMinorCardDisplay(card)}
          </div>
        </>
      )}
      {card.type === 'major' && (
        <>
          <div className={cn('font-bold text-accent', small ? 'text-xs' : 'text-base')}>
            {card.number}
          </div>
          <div className="flex flex-col items-center">
            {(() => {
              const IconComponent = MAJOR_ARCANA_ICONS[card.number];
              return IconComponent ? <IconComponent size={small ? 24 : 48} /> : null;
            })()}
            <div className={cn('text-center font-display leading-tight text-card-foreground mt-1', small ? 'text-[8px]' : 'text-xs')}>
              {card.name}
            </div>
          </div>
          {showEffect && !small && (
            <div className="text-[9px] text-card-foreground text-center leading-tight px-1">
              {getMajorEffect(card.number)}
            </div>
          )}
          {isPersistent && (
            <div className="absolute top-0 left-0 w-full flex justify-center">
              <Star size={12} weight="fill" className="text-accent" />
            </div>
          )}
          <div className={cn('font-bold text-accent rotate-180', small ? 'text-xs' : 'text-base')}>
            {card.number}
          </div>
        </>
      )}
    </motion.button>
  );

  if (enableHoverPreview) {
    const suit = card.type === 'minor' ? (card.changedSuit || card.suit) : null;
    
    return (
      <HoverCard openDelay={200} closeDelay={100}>
        <HoverCardTrigger asChild>
          {cardElement}
        </HoverCardTrigger>
        <HoverCardContent className={cn("w-auto p-0", isMajor ? "border-accent" : suit ? suitColors[suit] : "")} side="top" align="center">
          {isMajor ? (
            <div className="flex flex-col items-center rounded-lg border-2 border-accent bg-card p-4 shadow-xl min-w-[160px]">
              <div className="font-bold text-accent text-xl mb-2">
                {card.number}
              </div>
              <div className="flex flex-col items-center">
                {(() => {
                  const IconComponent = MAJOR_ARCANA_ICONS[card.number];
                  return IconComponent ? <IconComponent size={64} /> : null;
                })()}
                <div className="text-center font-display text-lg text-card-foreground mt-2">
                  {card.name}
                </div>
              </div>
              <div className="text-sm text-card-foreground text-center leading-snug px-2 mt-3 max-w-[200px]">
                {getMajorEffect(card.number)}
              </div>
            </div>
          ) : (
            <div className={cn("flex flex-col items-center rounded-lg border-2 p-4 shadow-xl min-w-[160px]", suit ? suitColors[suit] : "", suit ? suitBgColors[suit] : "bg-card")}>
              <div className={cn("font-bold text-xl mb-2 text-card-foreground flex items-center gap-1")}>
                {getMinorCardDisplay(card as MinorArcanaCard)}
                {suitSymbols[suit!]}
                {(card as MinorArcanaCard).halved && <Minus size={14} className="text-destructive" />}
                {(card as MinorArcanaCard).doubled && <Plus size={14} className="text-accent" />}
                {(card as MinorArcanaCard).increasedValue && <span className="text-sm text-accent">+{(card as MinorArcanaCard).increasedValue}</span>}
                {(card as MinorArcanaCard).wandsReduction && <span className="text-sm text-destructive">-{(card as MinorArcanaCard).wandsReduction}</span>}
              </div>
              <div className="flex flex-col items-center">
                {isCourtCard(card as MinorArcanaCard) ? (
                  (() => {
                    const CourtIcon = COURT_CARD_ICONS[(card as MinorArcanaCard).rank];
                    return CourtIcon ? <CourtIcon size={64} suitColor={suitColorValues[suit!]} /> : null;
                  })()
                ) : (
                  <div className="text-5xl">
                    {suitSymbols[suit!]}
                  </div>
                )}
                {isCourtCard(card as MinorArcanaCard) && (
                  <>
                    <div className="text-base font-display text-card-foreground mt-2">{(card as MinorArcanaCard).rank}</div>
                    <div className="text-sm text-card-foreground/90 text-center leading-snug px-2 mt-2 max-w-[200px]">
                      {COURT_CARD_EFFECTS[(card as MinorArcanaCard).rank]}
                    </div>
                  </>
                )}
                {!isCourtCard(card as MinorArcanaCard) && ruleSet === 'wizard' && getMinorWizardEffect((card as MinorArcanaCard).rank) && (
                  <div className="text-sm text-card-foreground/90 text-center leading-snug px-2 mt-2 max-w-[200px]">
                    {getMinorWizardEffect((card as MinorArcanaCard).rank)}
                  </div>
                )}
                {!isCourtCard(card as MinorArcanaCard) && ruleSet !== 'wizard' && getMinorDescription((card as MinorArcanaCard).rank) && (
                  <div className="text-sm text-card-foreground/90 text-center leading-snug px-2 mt-2 max-w-[200px]">
                    {getMinorDescription((card as MinorArcanaCard).rank)}
                  </div>
                )}
              </div>
            </div>
          )}
        </HoverCardContent>
      </HoverCard>
    );
  }

  return cardElement;
}

export function CardBack({ small }: { small?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-lg border-2 border-primary bg-gradient-to-br from-primary to-primary/70 shadow-lg',
        small ? 'h-24 w-16' : 'h-48 w-32'
      )}
    >
      <div className="text-primary-foreground font-display text-xl">✧</div>
    </div>
  );
}
