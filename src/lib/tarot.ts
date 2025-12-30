export type Suit = 'Cups' | 'Wands' | 'Pentacles' | 'Swords';
export type MinorRank = 'Ace' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'Daughter' | 'Son' | 'Mother' | 'Father';

export interface MinorArcanaCard {
  type: 'minor';
  suit: Suit;
  rank: MinorRank;
  value: number;
  id: string;
  daughterChoice?: 1 | 10;
  halved?: boolean;
  doubled?: boolean;
  changedSuit?: Suit;
  increasedValue?: number;
  inNonMatchingPile?: boolean;
  wandsReduction?: number;
}

export interface MajorArcanaCard {
  type: 'major';
  name: string;
  number: number;
  id: string;
}

export type TarotCard = MinorArcanaCard | MajorArcanaCard;

export interface ProtectedPile {
  suit: Suit;
  player: 1 | 2;
}

export interface BlockedSuit {
  suit: Suit;
  turnsRemaining: number;
}

export interface PersistentMajorArcana {
  card: MajorArcanaCard;
  player: 1 | 2;
}

export interface Player {
  id: 1 | 2;
  name: string;
  hand: TarotCard[];
  pileScores: Record<Suit, number>;
}

export type RuleSet = 'apprentice' | 'wizard';

export interface PendingAction {
  type: 'fool_discard' | 'daughter_choice' | 'high_priestess_suit' | 'emperor_swap' | 
        'hierophant_halve' | 'strength_play' | 'death_discard' | 'temperance_take' |
        'tower_double' | 'star_suit' | 'judgment_suit' | 'select_cards_discard' | 'draw_choice' | 'world_pick' | 'wizard_major_cost' |
        'minor_3_move' | 'minor_6_increase' | 'minor_8_increase' | 'lovers_take' | 'chariot_transform' | 
        'emperor_take' | 'devil_double' | 'tower_play_major' | 'star_any_pile' | 'judgment_clear' |
        'death_discard_major' | 'temperance_swap' | 'five_effect_play' | 'wands_subtract' | 'opening_daughter_choice';
  card?: TarotCard;
  strengthPlaysRemaining?: number;
  cardToModify?: MinorArcanaCard;
  majorCardToPlay?: MajorArcanaCard;
  minorCardToPlay?: MinorArcanaCard;
  wandsSubtractPlayer?: 1 | 2;
  openingPlayerKey?: 'player1' | 'player2';
}

export interface GameLogEntry {
  player: 1 | 2;
  action: 'play' | 'draw' | 'pass' | 'effect';
  card?: TarotCard;
  message: string;
  timestamp: number;
}

export interface GameState {
  phase: 'opening' | 'playing' | 'gameOver';
  deck: TarotCard[];
  discard: TarotCard[];
  players: [Player, Player];
  currentPlayer: 1 | 2;
  piles: Record<Suit, { player1: MinorArcanaCard[]; player2: MinorArcanaCard[] }>;
  openingCards: { player1?: TarotCard; player2?: TarotCard };
  winner?: 1 | 2;
  winningMessage?: string;
  protectedPiles: ProtectedPile[];
  blockedSuit?: BlockedSuit;
  hermitTurnsRemaining: number;
  targetToWin: number;
  pendingAction?: PendingAction;
  viewingOpponentHand?: boolean;
  lastPlayedMajor?: MajorArcanaCard;
  canCancelWithMagician?: boolean;
  faceUpCards: TarotCard[];
  gameLog: GameLogEntry[];
  lastOpponentPlay?: TarotCard;
  lastOpponentDraw?: TarotCard;
  lastOpponentDrawWasBlind?: boolean;
  showOpponentAction?: boolean;
  ruleSet: RuleSet;
  persistentMajorArcana: PersistentMajorArcana[];
  gallery: TarotCard[];
  extraDrawsThisTurn: number;
  extraPlaysUsedThisTurn?: number;
}

const SUITS: Suit[] = ['Cups', 'Wands', 'Pentacles', 'Swords'];

const MINOR_RANKS: { rank: MinorRank; value: number }[] = [
  { rank: 'Ace', value: 1 },
  { rank: '2', value: 2 },
  { rank: '3', value: 3 },
  { rank: '4', value: 4 },
  { rank: '5', value: 5 },
  { rank: '6', value: 6 },
  { rank: '7', value: 7 },
  { rank: '8', value: 8 },
  { rank: '9', value: 9 },
  { rank: '10', value: 10 },
  { rank: 'Daughter', value: 0 },
  { rank: 'Son', value: 0 },
  { rank: 'Mother', value: 0 },
  { rank: 'Father', value: 0 },
];

export const MAJOR_ARCANA_NAMES: string[] = [
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor',
  'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit',
  'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance',
  'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World'
];

export const MAJOR_ARCANA_EFFECTS_APPRENTICE: Record<number, string> = {
  0: 'Discard any cards, draw that many',
  1: 'Cancel another Major Arcana',
  2: 'Block a suit for 4 turns',
  3: 'Draw 2 cards',
  4: 'Swap piles with opponent',
  5: 'Halve a card\'s value (round up)',
  6: 'View opponent\'s hand',
  7: 'Draw until 1 more card than opponent',
  8: 'Play 2 more cards this turn',
  9: 'Block Major Arcana for 2 turns',
  10: 'Play bottom card of deck',
  11: 'Both discard to 3 cards',
  12: 'Opponent discards 2 random cards',
  13: 'Discard a card in play',
  14: 'Take opponent\'s card in losing suit',
  15: 'Swap hands with opponent',
  16: 'Double a card\'s value',
  17: 'Change played card\'s suit',
  18: 'Target becomes 20',
  19: 'Target becomes 22',
  20: 'Discard all cards of one suit',
  21: 'Draw from discard pile',
};

export const MAJOR_ARCANA_EFFECTS_WIZARD: Record<number, string> = {
  0: 'Discard any cards, draw that many',
  1: 'Cancel another Major Arcana',
  2: 'Play with card to change its suit',
  3: 'Draw 5 cards',
  4: 'Take opponent\'s card from suit they lead',
  5: 'Halve a card\'s value (round up)',
  6: 'View opponent\'s hand and take a card',
  7: 'Turn all cards in hand into 7s of random suits',
  8: 'Play 2 other cards this turn',
  9: '⭐ Match a card number to draw 2',
  10: 'Play the top 3 cards of the deck',
  11: 'Opponent discards down to 3 cards',
  12: 'Opponent discards 2 random cards',
  13: 'Discard a card in play (including Major)',
  14: 'Swap one pile with opponent',
  15: 'Double a card\'s value',
  16: '⭐ Play Major Arcana to any pile for half value',
  17: '⭐ Play minor cards to any pile for half value',
  18: '⭐ Draw a card when you discard',
  19: '⭐ Play an extra card each turn',
  20: 'Discard all cards of one suit',
  21: '⭐ Draw 1 extra card each turn',
};

export const MAJOR_ARCANA_EFFECTS: Record<number, string> = MAJOR_ARCANA_EFFECTS_APPRENTICE;

export const MINOR_ARCANA_EFFECTS_WIZARD: Record<string, string> = {
  'Ace': 'Worth 11 when discarding for Major Arcana',
  '2': 'Draw an extra card',
  '3': 'Move one of your cards to another pile (half value)',
  '4': 'Draw the top card of the discard pile',
  '5': 'Play a minor arcana if discarded',
  '6': 'Increase the value of a card in hand',
  '7': 'Reveal top card: minor = you draw, major = opponent draws',
  '8': 'Increase value of a played card of another suit',
  '9': 'Clear the gallery',
  '10': 'No special effect',
};

export const COURT_CARD_EFFECTS: Record<string, string> = {
  Daughter: 'Worth 1 or 10 (your choice)',
  Son: 'Worth smallest card in pile (0 if alone)',
  Mother: 'Protects pile from Major Arcana',
  Father: 'Worth largest card in pile (0 if alone)',
};

export function createDeck(): TarotCard[] {
  const deck: TarotCard[] = [];
  
  for (const suit of SUITS) {
    for (const { rank, value } of MINOR_RANKS) {
      deck.push({
        type: 'minor',
        suit,
        rank,
        value,
        id: `${suit}-${rank}`,
      });
    }
  }
  
  for (let i = 0; i < MAJOR_ARCANA_NAMES.length; i++) {
    deck.push({
      type: 'major',
      name: MAJOR_ARCANA_NAMES[i],
      number: i,
      id: `major-${i}`,
    });
  }
  
  return deck;
}

export function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function drawCard(state: GameState): { card: TarotCard | null; newState: GameState } {
  let deck = [...state.deck];
  let discard = [...state.discard];
  
  if (deck.length === 0) {
    if (discard.length === 0) {
      return { card: null, newState: state };
    }
    deck = shuffle(discard);
    discard = [];
  }
  
  const card = deck.pop()!;
  return {
    card,
    newState: { ...state, deck, discard },
  };
}

export function drawMultipleCards(state: GameState, count: number): { cards: TarotCard[]; newState: GameState } {
  let currentState = state;
  const cards: TarotCard[] = [];
  
  for (let i = 0; i < count; i++) {
    const result = drawCard(currentState);
    if (result.card) {
      cards.push(result.card);
      currentState = result.newState;
    }
  }
  
  return { cards, newState: currentState };
}

export function getCardDisplayName(card: TarotCard): string {
  if (card.type === 'major') {
    return card.name;
  }
  const suitName = card.changedSuit || card.suit;
  return `${card.rank} of ${suitName}`;
}

export function isMinorArcana(card: TarotCard): card is MinorArcanaCard {
  return card.type === 'minor';
}

export function isMajorArcana(card: TarotCard): card is MajorArcanaCard {
  return card.type === 'major';
}

export function isCourtCard(card: MinorArcanaCard): boolean {
  return ['Daughter', 'Son', 'Mother', 'Father'].includes(card.rank);
}

export function getEffectiveSuit(card: MinorArcanaCard): Suit {
  return card.changedSuit || card.suit;
}

export function calculateCardValue(card: MinorArcanaCard, pileCards: MinorArcanaCard[]): number {
  let baseValue = card.value;
  
  if (card.rank === 'Daughter') {
    baseValue = card.daughterChoice || 1;
  } else if (card.rank === 'Son') {
    const numericCards = pileCards.filter(c => 
      !isCourtCard(c) && c.id !== card.id
    );
    if (numericCards.length > 0) {
      baseValue = Math.min(...numericCards.map(c => c.value));
    } else {
      baseValue = 0;
    }
  } else if (card.rank === 'Mother') {
    baseValue = 0;
  } else if (card.rank === 'Father') {
    const numericCards = pileCards.filter(c => 
      !isCourtCard(c) && c.id !== card.id
    );
    if (numericCards.length > 0) {
      baseValue = Math.max(...numericCards.map(c => c.value));
    } else {
      baseValue = 0;
    }
  }
  
  if (card.increasedValue) {
    baseValue += card.increasedValue;
  }
  
  if (card.wandsReduction) {
    baseValue = Math.max(0, baseValue - card.wandsReduction);
  }
  
  if (card.halved) {
    baseValue = Math.ceil(baseValue / 2);
  }
  if (card.doubled) {
    baseValue = baseValue * 2;
  }
  
  if (card.inNonMatchingPile) {
    baseValue = Math.ceil(baseValue / 2);
  }
  
  return baseValue;
}

export function calculatePileScore(cards: MinorArcanaCard[]): number {
  return cards.reduce((sum, card) => {
    return sum + calculateCardValue(card, cards);
  }, 0);
}

export function checkWinCondition(state: GameState): { winner: 1 | 2; suit: Suit } | null {
  for (const suit of SUITS) {
    const p1Score = calculatePileScore(state.piles[suit].player1);
    const p2Score = calculatePileScore(state.piles[suit].player2);
    
    if (p1Score - p2Score === state.targetToWin) {
      return { winner: 1, suit };
    }
    if (p2Score - p1Score === state.targetToWin) {
      return { winner: 2, suit };
    }
  }
  return null;
}

export function isPileProtected(state: GameState, suit: Suit, player: 1 | 2): boolean {
  return state.protectedPiles.some(p => p.suit === suit && p.player === player);
}

export function isSuitBlocked(state: GameState, suit: Suit): boolean {
  return state.blockedSuit?.suit === suit && state.blockedSuit.turnsRemaining > 0;
}

export function areMajorArcanaBlocked(state: GameState): boolean {
  return state.hermitTurnsRemaining > 0;
}

export function getAllCardsInPlay(state: GameState): { card: MinorArcanaCard; suit: Suit; player: 1 | 2 }[] {
  const cards: { card: MinorArcanaCard; suit: Suit; player: 1 | 2 }[] = [];
  
  for (const suit of SUITS) {
    for (const card of state.piles[suit].player1) {
      cards.push({ card, suit, player: 1 });
    }
    for (const card of state.piles[suit].player2) {
      cards.push({ card, suit, player: 2 });
    }
  }
  
  return cards;
}

export function getSuitsWhereOpponentLeads(state: GameState, player: 1 | 2): Suit[] {
  const opponent = player === 1 ? 2 : 1;
  const suits: Suit[] = [];
  
  for (const suit of SUITS) {
    const playerScore = calculatePileScore(state.piles[suit][`player${player}`]);
    const opponentScore = calculatePileScore(state.piles[suit][`player${opponent}`]);
    
    if (opponentScore > playerScore) {
      suits.push(suit);
    }
  }
  
  return suits;
}

export function createInitialState(ruleSet: RuleSet = 'apprentice'): GameState {
  const deck = shuffle(createDeck());
  
  const player1Hand: TarotCard[] = [];
  const player2Hand: TarotCard[] = [];
  
  for (let i = 0; i < 5; i++) {
    player1Hand.push(deck.pop()!);
    player2Hand.push(deck.pop()!);
  }
  
  const faceUpCards: TarotCard[] = [];
  for (let i = 0; i < 4; i++) {
    if (deck.length > 0) {
      faceUpCards.push(deck.pop()!);
    }
  }
  
  return {
    phase: 'opening',
    deck,
    discard: [],
    players: [
      {
        id: 1,
        name: 'Player 1',
        hand: player1Hand,
        pileScores: { Cups: 0, Wands: 0, Pentacles: 0, Swords: 0 },
      },
      {
        id: 2,
        name: 'Player 2',
        hand: player2Hand,
        pileScores: { Cups: 0, Wands: 0, Pentacles: 0, Swords: 0 },
      },
    ],
    currentPlayer: 1,
    piles: {
      Cups: { player1: [], player2: [] },
      Wands: { player1: [], player2: [] },
      Pentacles: { player1: [], player2: [] },
      Swords: { player1: [], player2: [] },
    },
    openingCards: {},
    protectedPiles: [],
    hermitTurnsRemaining: 0,
    targetToWin: 21,
    faceUpCards,
    gameLog: [],
    ruleSet,
    persistentMajorArcana: [],
    gallery: [],
    extraDrawsThisTurn: 0,
  };
}

export function getNumericMinorCards(hand: TarotCard[]): MinorArcanaCard[] {
  return hand.filter((card): card is MinorArcanaCard => 
    card.type === 'minor' && !isCourtCard(card)
  );
}

export function getCardsForWizardCost(hand: TarotCard[], excludeCardId?: string): TarotCard[] {
  return hand.filter(card => {
    if (excludeCardId && card.id === excludeCardId) return false;
    if (card.type === 'major') return true;
    if (card.type === 'minor' && !isCourtCard(card)) return true;
    return false;
  });
}

export function canPayMajorArcanaCost(hand: TarotCard[], majorNumber: number, ruleSet: RuleSet = 'apprentice'): boolean {
  if (majorNumber === 0) return true;
  const payableCards = getCardsForWizardCost(hand);
  const totalValue = payableCards.reduce((sum, card) => {
    if (card.type === 'major') {
      return sum + card.number;
    }
    if (ruleSet === 'wizard' && card.type === 'minor' && card.rank === 'Ace') {
      return sum + 11;
    }
    return sum + (card.type === 'minor' ? card.value : 0);
  }, 0);
  return totalValue >= majorNumber;
}

export function getWizardCostValue(card: TarotCard): number {
  if (card.type === 'major') return card.number;
  if (card.rank === 'Ace') return 11;
  return card.value;
}

export function refillFaceUpCards(state: GameState): GameState {
  let deck = [...state.deck];
  let discard = [...state.discard];
  const faceUpCards = [...state.faceUpCards];
  
  while (faceUpCards.length < 4 && (deck.length > 0 || discard.length > 0)) {
    if (deck.length === 0) {
      deck = shuffle(discard);
      discard = [];
    }
    if (deck.length > 0) {
      faceUpCards.push(deck.pop()!);
    }
  }
  
  return { ...state, deck, discard, faceUpCards };
}

export function takeFaceUpCard(state: GameState, cardId: string): { card: TarotCard | null; newState: GameState } {
  const cardIndex = state.faceUpCards.findIndex(c => c.id === cardId);
  if (cardIndex === -1) {
    return { card: null, newState: state };
  }
  
  const card = state.faceUpCards[cardIndex];
  const faceUpCards = state.faceUpCards.filter(c => c.id !== cardId);
  let newState = { ...state, faceUpCards };
  
  newState = refillFaceUpCards(newState);
  
  return { card, newState };
}

export function hasMinorCard(hand: TarotCard[]): boolean {
  return hand.some(card => card.type === 'minor');
}

export function getMinorCards(hand: TarotCard[]): MinorArcanaCard[] {
  return hand.filter((card): card is MinorArcanaCard => card.type === 'minor');
}

export function hasMagicianInHand(hand: TarotCard[]): boolean {
  return hand.some(card => card.type === 'major' && card.number === 1);
}

export const ALL_SUITS: Suit[] = SUITS;

export function hasPersistentMajor(state: GameState, player: 1 | 2, majorNumber: number): boolean {
  return state.persistentMajorArcana.some(p => p.player === player && p.card.number === majorNumber);
}

export function getSuitLeader(state: GameState, suit: Suit): 1 | 2 | null {
  const p1Score = calculatePileScore(state.piles[suit].player1);
  const p2Score = calculatePileScore(state.piles[suit].player2);
  const minThreshold = 21;
  if (p1Score > p2Score && p1Score >= minThreshold) return 1;
  if (p2Score > p1Score && p2Score >= minThreshold) return 2;
  return null;
}

export function getWizardSuitBonuses(state: GameState, player: 1 | 2): {
  cups: boolean;
  swords: boolean;
  wands: boolean;
  pentacles: boolean;
} {
  if (state.ruleSet !== 'wizard') {
    return { cups: false, swords: false, wands: false, pentacles: false };
  }
  return {
    cups: getSuitLeader(state, 'Cups') === player,
    swords: getSuitLeader(state, 'Swords') === player,
    wands: getSuitLeader(state, 'Wands') === player,
    pentacles: getSuitLeader(state, 'Pentacles') === player,
  };
}

export function getExtraCardsPerTurn(state: GameState, player: 1 | 2): number {
  let extra = 0;
  if (hasPersistentMajor(state, player, 19)) extra += 1;
  const bonuses = getWizardSuitBonuses(state, player);
  if (bonuses.swords) extra += 1;
  return extra;
}

export function getExtraDrawsPerTurn(state: GameState, player: 1 | 2): number {
  let extra = 0;
  if (hasPersistentMajor(state, player, 21)) extra += 1;
  const bonuses = getWizardSuitBonuses(state, player);
  if (bonuses.cups) extra += 1;
  return extra;
}

export function canPlayMajorFree(state: GameState, player: 1 | 2): boolean {
  const bonuses = getWizardSuitBonuses(state, player);
  return bonuses.pentacles;
}

export function getWandsTargetModifier(state: GameState, player: 1 | 2): number {
  return 0;
}

export function getWandsSubtractPlayer(state: GameState): 1 | 2 | null {
  if (state.ruleSet !== 'wizard') return null;
  return getSuitLeader(state, 'Wands');
}

export function getAceWizardValue(): number {
  return 11;
}

export function getMajorArcanaEffect(ruleSet: RuleSet, number: number): string {
  if (ruleSet === 'wizard') {
    return MAJOR_ARCANA_EFFECTS_WIZARD[number];
  }
  return MAJOR_ARCANA_EFFECTS_APPRENTICE[number];
}

export function isPersistentMajorArcana(majorNumber: number): boolean {
  return [9, 16, 17, 18, 19, 21].includes(majorNumber);
}

export function removePersistentMajor(state: GameState, player: 1 | 2, majorNumber: number): GameState {
  const newState = { ...state };
  const idx = newState.persistentMajorArcana.findIndex(p => p.player === player && p.card.number === majorNumber);
  if (idx !== -1) {
    const removed = newState.persistentMajorArcana[idx];
    newState.persistentMajorArcana = newState.persistentMajorArcana.filter((_, i) => i !== idx);
    newState.discard = [...newState.discard, removed.card];
  }
  return newState;
}
