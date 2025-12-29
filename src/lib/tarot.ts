export type Suit = 'Cups' | 'Wands' | 'Pentacles' | 'Swords';
export type MinorRank = 'Ace' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'Daughter' | 'Son' | 'Mother' | 'Father';

export interface MinorArcanaCard {
  type: 'minor';
  suit: Suit;
  rank: MinorRank;
  value: number;
  id: string;
}

export interface MajorArcanaCard {
  type: 'major';
  name: string;
  number: number;
  id: string;
}

export type TarotCard = MinorArcanaCard | MajorArcanaCard;

export interface Player {
  id: 1 | 2;
  name: string;
  hand: TarotCard[];
  pileScores: Record<Suit, number>;
}

export interface GameState {
  phase: 'opening' | 'playing' | 'gameOver';
  deck: TarotCard[];
  discard: TarotCard[];
  players: [Player, Player];
  currentPlayer: 1 | 2;
  piles: Record<Suit, { player1: TarotCard[]; player2: TarotCard[] }>;
  openingCards: { player1?: TarotCard; player2?: TarotCard };
  winner?: 1 | 2;
  winningMessage?: string;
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
  { rank: 'Daughter', value: 11 },
  { rank: 'Son', value: 12 },
  { rank: 'Mother', value: 13 },
  { rank: 'Father', value: 14 },
];

const MAJOR_ARCANA: string[] = [
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor',
  'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit',
  'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance',
  'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World'
];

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
  
  for (let i = 0; i < MAJOR_ARCANA.length; i++) {
    deck.push({
      type: 'major',
      name: MAJOR_ARCANA[i],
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

export function getCardDisplayName(card: TarotCard): string {
  if (card.type === 'major') {
    return card.name;
  }
  return `${card.rank} of ${card.suit}`;
}

export function isMinorArcana(card: TarotCard): card is MinorArcanaCard {
  return card.type === 'minor';
}

export function isMajorArcana(card: TarotCard): card is MajorArcanaCard {
  return card.type === 'major';
}

export function calculatePileScore(cards: TarotCard[]): number {
  return cards.reduce((sum, card) => {
    if (card.type === 'minor') {
      return sum + card.value;
    }
    return sum;
  }, 0);
}

export function checkWinCondition(state: GameState): { winner: 1 | 2; suit: Suit } | null {
  for (const suit of SUITS) {
    const p1Score = calculatePileScore(state.piles[suit].player1);
    const p2Score = calculatePileScore(state.piles[suit].player2);
    
    if (p1Score - p2Score === 21) {
      return { winner: 1, suit };
    }
    if (p2Score - p1Score === 21) {
      return { winner: 2, suit };
    }
  }
  return null;
}

export function createInitialState(): GameState {
  const deck = shuffle(createDeck());
  
  const player1Hand: TarotCard[] = [];
  const player2Hand: TarotCard[] = [];
  
  for (let i = 0; i < 5; i++) {
    player1Hand.push(deck.pop()!);
    player2Hand.push(deck.pop()!);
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
  };
}

export function hasMinorCard(hand: TarotCard[]): boolean {
  return hand.some(card => card.type === 'minor');
}

export function getMinorCards(hand: TarotCard[]): MinorArcanaCard[] {
  return hand.filter((card): card is MinorArcanaCard => card.type === 'minor');
}
