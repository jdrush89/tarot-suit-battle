import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { TarotCard, CardBack } from '@/components/TarotCard';
import { SuitPile } from '@/components/SuitPile';
import {
  GameState,
  TarotCard as TarotCardType,
  MinorArcanaCard,
  MajorArcanaCard,
  Suit,
  RuleSet,
  createInitialState,
  drawCard,
  drawMultipleCards,
  checkWinCondition,
  hasMinorCard,
  isMinorArcana,
  isMajorArcana,
  getCardDisplayName,
  areMajorArcanaBlocked,
  isSuitBlocked,
  isPileProtected,
  getAllCardsInPlay,
  getSuitsWhereOpponentLeads,
  hasMagicianInHand,
  calculatePileScore,
  shuffle,
  ALL_SUITS,
  getEffectiveSuit,
  takeFaceUpCard,
  refillFaceUpCards,
  getNumericMinorCards,
  getCardsForWizardCost,
  canPayMajorArcanaCost,
  hasPersistentMajor,
  getExtraCardsPerTurn,
  getExtraDrawsPerTurn,
  isPersistentMajorArcana,
  removePersistentMajor,
  isCourtCard,
  getWizardCostValue,
  canPlayMajorFree,
  getWizardSuitBonuses,
  getWandsSubtractPlayer,
} from '@/lib/tarot';
import { cn } from '@/lib/utils';
import { ArrowClockwise, Play, HandPalm, Eye, X, Check, Lightning, Robot, Users, ListBullets, CardsThree, Stack, Sparkle, GraduationCap, Star } from '@phosphor-icons/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const SUITS: Suit[] = ['Cups', 'Wands', 'Pentacles', 'Swords'];

type GameMode = 'select' | 'selectRuleSet' | 'human' | 'ai';

function getAIMove(state: GameState): { action: 'play'; card: TarotCardType } | { action: 'pass' } | { action: 'daughterChoice'; choice: 1 | 10 } | { action: 'suitSelect'; suit: Suit } {
  const aiHand = state.players[1].hand;
  
  const playableMinorCards = aiHand.filter(c => 
    isMinorArcana(c) && !isSuitBlocked(state, getEffectiveSuit(c))
  ) as MinorArcanaCard[];
  
  const hasPentaclesBonus = canPlayMajorFree(state, 2);
  
  const playableMajorCards = aiHand.filter(c => {
    if (!isMajorArcana(c) || areMajorArcanaBlocked(state)) return false;
    if (state.ruleSet === 'wizard' && c.number > 0 && !hasPentaclesBonus) {
      const handWithoutCard = aiHand.filter(h => h.id !== c.id);
      return canPayMajorArcanaCost(handWithoutCard, c.number, state.ruleSet);
    }
    return true;
  }) as MajorArcanaCard[];
  
  for (const suit of SUITS) {
    const myScore = calculatePileScore(state.piles[suit].player2);
    const oppScore = calculatePileScore(state.piles[suit].player1);
    const diff = myScore - oppScore;
    const needed = state.targetToWin - diff;
    
    if (needed > 0 && needed <= 10) {
      const perfectCard = playableMinorCards.find(c => {
        const effectiveSuit = getEffectiveSuit(c);
        if (effectiveSuit !== suit) return false;
        if (c.rank === 'Daughter') return needed === 1 || needed === 10;
        return c.value === needed;
      });
      if (perfectCard) {
        return { action: 'play', card: perfectCard };
      }
    }
  }
  
  const simpleMajors = playableMajorCards.filter(c => 
    [3, 6, 7, 21].includes(c.number)
  );
  if (simpleMajors.length > 0 && Math.random() > 0.7) {
    return { action: 'play', card: simpleMajors[0] };
  }
  
  if (playableMinorCards.length > 0) {
    const sortedCards = [...playableMinorCards].sort((a, b) => {
      const aScore = calculatePileScore(state.piles[getEffectiveSuit(a)].player2);
      const bScore = calculatePileScore(state.piles[getEffectiveSuit(b)].player2);
      return bScore - aScore;
    });
    return { action: 'play', card: sortedCards[0] };
  }
  
  return { action: 'pass' };
}

function getAIDaughterChoice(state: GameState): 1 | 10 {
  if (!state.pendingAction?.card || state.pendingAction.card.type !== 'minor') return 1;
  
  const card = state.pendingAction.card;
  const suit = getEffectiveSuit(card);
  const myScore = calculatePileScore(state.piles[suit].player2);
  const oppScore = calculatePileScore(state.piles[suit].player1);
  const diff = myScore - oppScore;
  
  if (diff + 10 === state.targetToWin) return 10;
  if (diff + 1 === state.targetToWin) return 1;
  
  return diff < state.targetToWin - 5 ? 10 : 1;
}

function getAISuitSelection(state: GameState, actionType: string): Suit {
  if (actionType === 'high_priestess_suit') {
    let bestSuit: Suit = 'Cups';
    let biggestLead = -Infinity;
    for (const suit of SUITS) {
      const oppScore = calculatePileScore(state.piles[suit].player1);
      const myScore = calculatePileScore(state.piles[suit].player2);
      const lead = oppScore - myScore;
      if (lead > biggestLead) {
        biggestLead = lead;
        bestSuit = suit;
      }
    }
    return bestSuit;
  }
  
  if (actionType === 'emperor_swap') {
    let bestSuit: Suit = 'Cups';
    let biggestDiff = -Infinity;
    for (const suit of SUITS) {
      if (isPileProtected(state, suit, 1) || isPileProtected(state, suit, 2)) continue;
      const oppScore = calculatePileScore(state.piles[suit].player1);
      const myScore = calculatePileScore(state.piles[suit].player2);
      const diff = oppScore - myScore;
      if (diff > biggestDiff) {
        biggestDiff = diff;
        bestSuit = suit;
      }
    }
    return bestSuit;
  }
  
  if (actionType === 'judgment_suit') {
    let bestSuit: Suit = 'Cups';
    let biggestLead = -Infinity;
    for (const suit of SUITS) {
      const oppScore = calculatePileScore(state.piles[suit].player1);
      const myScore = calculatePileScore(state.piles[suit].player2);
      const lead = oppScore - myScore;
      if (lead > biggestLead) {
        biggestLead = lead;
        bestSuit = suit;
      }
    }
    return bestSuit;
  }
  
  return SUITS[Math.floor(Math.random() * SUITS.length)];
}

function getAICardInPlaySelection(state: GameState, actionType: string): { card: MinorArcanaCard; suit: Suit; player: 1 | 2 } | null {
  const cardsInPlay = getAllCardsInPlay(state);
  
  if (actionType === 'hierophant_halve' || actionType === 'death_discard') {
    const opponentCards = cardsInPlay.filter(c => 
      c.player === 1 && !isPileProtected(state, c.suit, 1)
    );
    if (opponentCards.length > 0) {
      return opponentCards.sort((a, b) => b.card.value - a.card.value)[0];
    }
  }
  
  if (actionType === 'tower_double') {
    const myCards = cardsInPlay.filter(c => c.player === 2);
    if (myCards.length > 0) {
      return myCards.sort((a, b) => b.card.value - a.card.value)[0];
    }
  }
  
  if (actionType === 'temperance_take') {
    const losingSuits = getSuitsWhereOpponentLeads(state, 2);
    const validCards = cardsInPlay.filter(c => 
      c.player === 1 && losingSuits.includes(c.suit)
    );
    if (validCards.length > 0) {
      return validCards.sort((a, b) => b.card.value - a.card.value)[0];
    }
  }
  
  return cardsInPlay[0] || null;
}

export function TarotGame() {
  const [gameMode, setGameMode] = useState<GameMode>('select');
  const [pendingGameMode, setPendingGameMode] = useState<'human' | 'ai'>('human');
  const [gameState, setGameState] = useState<GameState>(() => createInitialState('apprentice'));
  const [selectedCard, setSelectedCard] = useState<TarotCardType | null>(null);
  const [message, setMessage] = useState<string>('Select a suit card for the opening round');
  const [selectedForDiscard, setSelectedForDiscard] = useState<Set<string>>(new Set());
  const [selectedForWizardCost, setSelectedForWizardCost] = useState<Set<string>>(new Set());
  const [showOpponentHand, setShowOpponentHand] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [showGameLog, setShowGameLog] = useState(false);
  const [showDiscardPile, setShowDiscardPile] = useState(false);

  const isAITurn = gameMode === 'ai' && gameState.currentPlayer === 2 && gameState.phase !== 'gameOver';

  const currentPlayerIndex = gameState.currentPlayer - 1;
  const currentPlayer = gameState.players[currentPlayerIndex];
  const otherPlayer = gameState.players[1 - currentPlayerIndex];

  const advanceTurn = useCallback((state: GameState): GameState => {
    let newState = { ...state };
    
    if (newState.blockedSuit && newState.blockedSuit.turnsRemaining > 0) {
      newState.blockedSuit = {
        ...newState.blockedSuit,
        turnsRemaining: newState.blockedSuit.turnsRemaining - 1,
      };
      if (newState.blockedSuit.turnsRemaining === 0) {
        newState.blockedSuit = undefined;
      }
    }
    
    if (newState.hermitTurnsRemaining > 0) {
      newState.hermitTurnsRemaining = newState.hermitTurnsRemaining - 1;
    }
    
    const wandsPlayer = getWandsSubtractPlayer(newState);
    if (wandsPlayer !== null && wandsPlayer === state.currentPlayer) {
      const cardsInPlay = getAllCardsInPlay(newState);
      if (cardsInPlay.length > 0) {
        newState.pendingAction = { type: 'wands_subtract', wandsSubtractPlayer: wandsPlayer };
        setMessage(`Wands bonus: Player ${wandsPlayer} picks a card to subtract 1 from`);
        return newState;
      }
    }
    
    newState.currentPlayer = state.currentPlayer === 1 ? 2 : 1;
    newState.lastPlayedMajor = undefined;
    newState.canCancelWithMagician = false;
    newState.extraPlaysUsedThisTurn = 0;
    
    if (newState.currentPlayer === 2) {
      newState.lastOpponentPlay = undefined;
      newState.lastOpponentDraw = undefined;
    }
    
    return newState;
  }, []);

  const promptDrawChoice = useCallback((state: GameState, drawsRemaining?: number): GameState => {
    const totalDraws = drawsRemaining ?? (1 + (state.extraDrawsThisTurn || 0) + getExtraDrawsPerTurn(state, state.currentPlayer));
    if (totalDraws > 1) {
      setMessage(`Choose a card to draw (${totalDraws} draws remaining)`);
    } else {
      setMessage('Choose a card to draw');
    }
    return {
      ...state,
      pendingAction: { type: 'draw_choice', strengthPlaysRemaining: totalDraws },
    };
  }, []);

  const completeDrawChoice = useCallback((state: GameState, card: TarotCardType, wasFaceUp: boolean = false): GameState => {
    const playerIdx = state.currentPlayer - 1;
    let newState: GameState = { ...state };
    
    newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
    newState.players[playerIdx] = {
      ...newState.players[playerIdx],
      hand: [...newState.players[playerIdx].hand, card],
    };
    
    const drawSource = wasFaceUp ? 'face-up' : 'deck';
    const isAIPlayer = gameMode === 'ai' && state.currentPlayer === 2;
    const logMessage = isAIPlayer && !wasFaceUp 
      ? 'Drew from deck (blind)'
      : `Drew ${getCardDisplayName(card)} from ${drawSource}`;
    newState.gameLog = [...newState.gameLog, { 
      player: state.currentPlayer, 
      action: 'draw', 
      message: logMessage, 
      card: isAIPlayer && !wasFaceUp ? undefined : card,
      timestamp: Date.now() 
    }];
    
    if (state.currentPlayer === 2) {
      newState.lastOpponentDraw = card;
      newState.lastOpponentDrawWasBlind = !wasFaceUp;
      newState.showOpponentAction = true;
    }
    
    const drawsRemaining = (state.pendingAction?.strengthPlaysRemaining || 1) - 1;
    
    if (drawsRemaining > 0) {
      if (drawsRemaining > 1) {
        setMessage(`Choose a card to draw (${drawsRemaining} draws remaining)`);
      } else {
        setMessage('Choose a card to draw (last draw)');
      }
      return {
        ...newState,
        pendingAction: { type: 'draw_choice', strengthPlaysRemaining: drawsRemaining },
      };
    }
    
    newState.pendingAction = undefined;
    newState.extraDrawsThisTurn = 0;
    newState = advanceTurn(newState);
    setMessage(`Player ${newState.currentPlayer}'s turn`);
    return newState;
  }, [advanceTurn, gameMode]);

  const handleDrawFromDeck = useCallback(() => {
    setGameState(prev => {
      const drawResult = drawCard(prev);
      if (!drawResult.card) {
        setMessage('No cards to draw!');
        return advanceTurn({ ...prev, pendingAction: undefined });
      }
      let newState = refillFaceUpCards(drawResult.newState);
      return completeDrawChoice(newState, drawResult.card, false);
    });
  }, [advanceTurn, completeDrawChoice]);

  const handleDrawFaceUp = useCallback((cardId: string) => {
    setGameState(prev => {
      const result = takeFaceUpCard(prev, cardId);
      if (!result.card) {
        setMessage('Card not available!');
        return prev;
      }
      return completeDrawChoice(result.newState, result.card, true);
    });
  }, [completeDrawChoice]);

  const endTurnWithDraw = useCallback((state: GameState): GameState => {
    return promptDrawChoice(state);
  }, [promptDrawChoice]);

  const checkExtraPlaysOrDraw = useCallback((state: GameState): GameState => {
    const extraPlays = getExtraCardsPerTurn(state, state.currentPlayer);
    const alreadyUsedExtraPlays = state.extraPlaysUsedThisTurn ?? 0;
    const remainingExtraPlays = extraPlays - alreadyUsedExtraPlays;

    if (remainingExtraPlays > 0) {
      const bonusSource = getWizardSuitBonuses(state, state.currentPlayer).swords ? 'Swords bonus' : 'The Sun';
      setMessage(`${bonusSource}: Play 1 more card (or pass)`);
      return {
        ...state,
        extraPlaysUsedThisTurn: alreadyUsedExtraPlays + 1,
        pendingAction: { type: 'strength_play', strengthPlaysRemaining: 1 },
      };
    }

    let newState: GameState = { ...state, extraPlaysUsedThisTurn: 0 };
    newState = endTurnWithDraw(newState);
    setMessage(`Player ${newState.currentPlayer}'s turn`);
    return newState;
  }, [endTurnWithDraw]);

  const handleOpeningCardSelect = useCallback((card: TarotCardType) => {
    if (card.type !== 'minor') return;
    
    const minorCard = card as MinorArcanaCard;
    
    if (minorCard.rank === 'Daughter' && !minorCard.daughterChoice) {
      setGameState(prev => {
        const playerKey = prev.currentPlayer === 1 ? 'player1' : 'player2';
        const playerIdx = prev.currentPlayer - 1;
        
        const newState = { ...prev };
        newState.players = [...prev.players] as [typeof prev.players[0], typeof prev.players[1]];
        newState.players[playerIdx] = {
          ...prev.players[playerIdx],
          hand: prev.players[playerIdx].hand.filter(c => c.id !== card.id),
        };
        
        newState.pendingAction = { 
          type: 'opening_daughter_choice', 
          card: minorCard,
          openingPlayerKey: playerKey
        };
        setMessage('Daughter: Choose value 1 or 10');
        return newState;
      });
      return;
    }
    
    setGameState(prev => {
      const newState = { ...prev };
      const playerKey = prev.currentPlayer === 1 ? 'player1' : 'player2';
      
      newState.openingCards = {
        ...prev.openingCards,
        [playerKey]: card,
      };
      
      const playerIdx = prev.currentPlayer - 1;
      newState.players = [...prev.players] as [typeof prev.players[0], typeof prev.players[1]];
      newState.players[playerIdx] = {
        ...prev.players[playerIdx],
        hand: prev.players[playerIdx].hand.filter(c => c.id !== card.id),
      };
      
      if (prev.currentPlayer === 1) {
        newState.currentPlayer = 2;
        setMessage('Player 2: Select a suit card for the opening round');
      } else {
        const p1Card = newState.openingCards.player1;
        const p2Card = newState.openingCards.player2;
        
        let firstPlayer: 1 | 2 = 1;
        
        if (p1Card && p2Card && p1Card.type === 'minor' && p2Card.type === 'minor') {
          firstPlayer = p1Card.value >= p2Card.value ? 1 : 2;
          setMessage(`${firstPlayer === 1 ? 'Player 1' : 'Player 2'} goes first!`);
        } else if (!p1Card) {
          firstPlayer = 1;
          setMessage('Player 1 goes first (no suit card)');
        } else if (!p2Card) {
          firstPlayer = 2;
          setMessage('Player 2 goes first (no suit card)');
        }
        
        if (p1Card && p1Card.type === 'minor') {
          newState.piles = { ...newState.piles };
          const suit = getEffectiveSuit(p1Card);
          newState.piles[suit] = {
            ...newState.piles[suit],
            player1: [...newState.piles[suit].player1, p1Card],
          };
        }
        if (p2Card && p2Card.type === 'minor') {
          newState.piles = { ...newState.piles };
          const suit = getEffectiveSuit(p2Card);
          newState.piles[suit] = {
            ...newState.piles[suit],
            player2: [...newState.piles[suit].player2, p2Card],
          };
        }
        
        const draw1 = drawCard(newState);
        if (draw1.card) {
          newState.deck = draw1.newState.deck;
          newState.discard = draw1.newState.discard;
          newState.players[0] = {
            ...newState.players[0],
            hand: [...newState.players[0].hand, draw1.card],
          };
        }
        
        const draw2 = drawCard(newState);
        if (draw2.card) {
          newState.deck = draw2.newState.deck;
          newState.discard = draw2.newState.discard;
          newState.players[1] = {
            ...newState.players[1],
            hand: [...newState.players[1].hand, draw2.card],
          };
        }
        
        newState.currentPlayer = firstPlayer;
        newState.phase = 'playing';
      }
      
      return newState;
    });
  }, []);

  const handleSkipOpening = useCallback(() => {
    setGameState(prev => {
      const newState = { ...prev };
      
      if (prev.currentPlayer === 1) {
        newState.currentPlayer = 2;
        setMessage('Player 2: Select a suit card for the opening round');
      } else {
        const p1Card = newState.openingCards.player1;
        
        let firstPlayer: 1 | 2 = 2;
        if (!p1Card) {
          firstPlayer = 1;
          setMessage('Player 1 goes first (no suit card)');
        } else {
          setMessage('Player 2 goes first (no suit card)');
        }
        
        if (p1Card && p1Card.type === 'minor') {
          newState.piles = { ...newState.piles };
          const suit = getEffectiveSuit(p1Card);
          newState.piles[suit] = {
            ...newState.piles[suit],
            player1: [...newState.piles[suit].player1, p1Card],
          };
        }
        
        const draw1 = drawCard(newState);
        if (draw1.card) {
          newState.deck = draw1.newState.deck;
          newState.discard = draw1.newState.discard;
          newState.players[0] = {
            ...newState.players[0],
            hand: [...newState.players[0].hand, draw1.card],
          };
        }
        
        const draw2 = drawCard(newState);
        if (draw2.card) {
          newState.deck = draw2.newState.deck;
          newState.discard = draw2.newState.discard;
          newState.players[1] = {
            ...newState.players[1],
            hand: [...newState.players[1].hand, draw2.card],
          };
        }
        
        newState.currentPlayer = firstPlayer;
        newState.phase = 'playing';
      }
      
      return newState;
    });
  }, []);

  const playMinorCard = useCallback((card: MinorArcanaCard, state: GameState, skipDraw = false, targetSuit?: Suit): GameState => {
    let newState = { ...state };
    const playerIdx = state.currentPlayer - 1;
    const playerKey = state.currentPlayer === 1 ? 'player1' : 'player2';
    const isWizard = state.ruleSet === 'wizard';
    
    const originalSuit = getEffectiveSuit(card);
    const suit = targetSuit || originalSuit;
    const isNonMatchingPile = targetSuit && targetSuit !== originalSuit;
    
    if (isSuitBlocked(state, suit)) {
      setMessage(`${suit} is blocked!`);
      return state;
    }
    
    newState.players = [...state.players] as [typeof state.players[0], typeof state.players[1]];
    newState.players[playerIdx] = {
      ...state.players[playerIdx],
      hand: state.players[playerIdx].hand.filter(c => c.id !== card.id),
    };
    
    const cardToPlay: MinorArcanaCard = isNonMatchingPile 
      ? { ...card, inNonMatchingPile: true, changedSuit: suit }
      : card;
    
    newState.piles = { ...state.piles };
    newState.piles[suit] = {
      ...state.piles[suit],
      [playerKey]: [...state.piles[suit][playerKey], cardToPlay],
    };
    
    const logMessage = `Played ${getCardDisplayName(card)}${isNonMatchingPile ? ` to ${suit} (half value)` : ''}`;
    newState.gameLog = [...newState.gameLog, { 
      player: state.currentPlayer, 
      action: 'play', 
      message: logMessage, 
      card: cardToPlay, 
      timestamp: Date.now() 
    }];
    
    if (state.currentPlayer === 2) {
      newState.lastOpponentPlay = cardToPlay;
      newState.showOpponentAction = true;
    }
    
    if (card.rank === 'Mother') {
      newState.protectedPiles = [
        ...state.protectedPiles.filter(p => !(p.suit === suit && p.player === state.currentPlayer)),
        { suit, player: state.currentPlayer },
      ];
    }
    
    if (card.rank === 'Daughter' && !card.daughterChoice) {
      newState.pendingAction = { type: 'daughter_choice', card: cardToPlay };
      setMessage('Daughter: Choose value 1 or 10');
      return newState;
    }
    
    if (isWizard && !isCourtCard(card)) {
      const rankNum = parseInt(card.rank);
      
      if (rankNum === 2) {
        newState.extraDrawsThisTurn = (newState.extraDrawsThisTurn || 0) + 1;
        newState.gameLog = [...newState.gameLog, { 
          player: state.currentPlayer, 
          action: 'effect', 
          message: `2 effect: Will draw an extra card this turn`, 
          timestamp: Date.now() 
        }];
      }
      
      if (rankNum === 3) {
        const myCards = getAllCardsInPlay(newState).filter(c => c.player === state.currentPlayer);
        if (myCards.length > 0) {
          newState.pendingAction = { type: 'minor_3_move' };
          setMessage('3 effect: Choose one of your cards to move to another pile');
          return newState;
        }
      }
      
      if (rankNum === 4) {
        if (newState.discard.length > 0) {
          const topDiscard = newState.discard[newState.discard.length - 1];
          newState.discard = newState.discard.slice(0, -1);
          newState.players[playerIdx] = {
            ...newState.players[playerIdx],
            hand: [...newState.players[playerIdx].hand, topDiscard],
          };
          newState.gameLog = [...newState.gameLog, { 
            player: state.currentPlayer, 
            action: 'effect', 
            message: `4 effect: Drew ${getCardDisplayName(topDiscard)} from discard`, 
            card: topDiscard,
            timestamp: Date.now() 
          }];
        }
      }
      
      if (rankNum === 6) {
        const handMinors = newState.players[playerIdx].hand.filter(isMinorArcana);
        if (handMinors.length > 0) {
          newState.pendingAction = { type: 'minor_6_increase' };
          setMessage('6 effect: Choose a card in hand to increase its value');
          return newState;
        }
      }
      
      if (rankNum === 7) {
        if (newState.deck.length > 0) {
          const topCard = newState.deck[newState.deck.length - 1];
          newState.deck = newState.deck.slice(0, -1);
          const opponentIdx = 1 - playerIdx;
          
          if (isMinorArcana(topCard)) {
            newState.players[playerIdx] = {
              ...newState.players[playerIdx],
              hand: [...newState.players[playerIdx].hand, topCard],
            };
            newState.gameLog = [...newState.gameLog, { 
              player: state.currentPlayer, 
              action: 'effect', 
              message: `7 effect: Revealed ${getCardDisplayName(topCard)} (minor) - you draw it`, 
              card: topCard,
              timestamp: Date.now() 
            }];
          } else {
            newState.players[opponentIdx] = {
              ...newState.players[opponentIdx],
              hand: [...newState.players[opponentIdx].hand, topCard],
            };
            newState.gameLog = [...newState.gameLog, { 
              player: state.currentPlayer, 
              action: 'effect', 
              message: `7 effect: Revealed ${getCardDisplayName(topCard)} (major) - opponent draws it`, 
              card: topCard,
              timestamp: Date.now() 
            }];
          }
        }
      }
      
      if (rankNum === 8) {
        const otherSuitCards = getAllCardsInPlay(newState).filter(c => 
          c.player === state.currentPlayer && getEffectiveSuit(c.card) !== suit
        );
        if (otherSuitCards.length > 0) {
          newState.pendingAction = { type: 'minor_8_increase' };
          setMessage('8 effect: Choose a played card of another suit to increase');
          return newState;
        }
      }
      
      if (rankNum === 9) {
        newState.discard = [...newState.discard, ...newState.faceUpCards];
        newState.faceUpCards = [];
        newState = refillFaceUpCards(newState);
        newState.gameLog = [...newState.gameLog, { 
          player: state.currentPlayer, 
          action: 'effect', 
          message: `9 effect: Cleared the gallery`, 
          timestamp: Date.now() 
        }];
      }
      
      if (hasPersistentMajor(newState, state.currentPlayer, 9)) {
        for (const otherSuit of ALL_SUITS) {
          if (otherSuit === suit) continue;
          const pile = newState.piles[otherSuit][playerKey];
          const matchingCard = pile.find(c => !isCourtCard(c) && c.value === card.value);
          if (matchingCard) {
            const drawResult = drawMultipleCards(newState, 2);
            newState = drawResult.newState;
            newState.players[playerIdx] = {
              ...newState.players[playerIdx],
              hand: [...newState.players[playerIdx].hand, ...drawResult.cards],
            };
            newState.gameLog = [...newState.gameLog, { 
              player: state.currentPlayer, 
              action: 'effect', 
              message: `The Hermit: Matched ${card.value} in ${otherSuit} - drew 2 cards`, 
              timestamp: Date.now() 
            }];
            break;
          }
        }
      }
    }
    
    const winResult = checkWinCondition(newState);
    if (winResult) {
      newState.phase = 'gameOver';
      newState.winner = winResult.winner;
      newState.winningMessage = `Player ${winResult.winner} wins with exactly ${newState.targetToWin} more in ${winResult.suit}!`;
      setMessage(newState.winningMessage);
      return newState;
    }
    
    if (!skipDraw) {
      return checkExtraPlaysOrDraw(newState);
    }
    
    return newState;
  }, [endTurnWithDraw, checkExtraPlaysOrDraw]);

  const handleMajorArcana = useCallback((card: MajorArcanaCard, state: GameState): GameState => {
    if (areMajorArcanaBlocked(state)) {
      setMessage('Major Arcana are blocked by The Hermit!');
      return state;
    }
    
    let newState = { ...state };
    const playerIdx = state.currentPlayer - 1;
    const opponentIdx = 1 - playerIdx;
    const isWizard = state.ruleSet === 'wizard';
    const hasPentaclesBonus = canPlayMajorFree(state, state.currentPlayer);
    
    newState.players = [...state.players] as [typeof state.players[0], typeof state.players[1]];
    newState.players[playerIdx] = {
      ...state.players[playerIdx],
      hand: state.players[playerIdx].hand.filter(c => c.id !== card.id),
    };
    
    if (isWizard && isPersistentMajorArcana(card.number)) {
      newState.persistentMajorArcana = [...newState.persistentMajorArcana, { card, player: state.currentPlayer }];
    } else {
      newState.discard = [...state.discard, card];
    }
    newState.lastPlayedMajor = card;
    
    const logMessage = hasPentaclesBonus && card.number > 0 
      ? `Played ${card.name} (Pentacles bonus: free)` 
      : `Played ${card.name}`;
    newState.gameLog = [...newState.gameLog, { 
      player: state.currentPlayer, 
      action: 'play', 
      message: logMessage, 
      card, 
      timestamp: Date.now() 
    }];
    
    if (state.currentPlayer === 2) {
      newState.lastOpponentPlay = card;
      newState.showOpponentAction = true;
    }
    
    if (hasMagicianInHand(state.players[opponentIdx].hand)) {
      newState.canCancelWithMagician = true;
    }

    switch (card.number) {
      case 0: {
        setMessage('The Fool: Select cards to discard, then confirm');
        newState.pendingAction = { type: 'fool_discard' };
        setSelectedForDiscard(new Set());
        return newState;
      }
      
      case 1: {
        setMessage('The Magician can only cancel other Major Arcana');
        return endTurnWithDraw(newState);
      }
      
      case 2: {
        if (isWizard) {
          const minorCards = newState.players[playerIdx].hand.filter(isMinorArcana);
          if (minorCards.length === 0) {
            setMessage('The High Priestess: No minor arcana cards to modify');
            return endTurnWithDraw(newState);
          }
          setMessage('The High Priestess: Choose a card to change its suit');
          newState.pendingAction = { type: 'star_suit' };
          return newState;
        } else {
          setMessage('The High Priestess: Choose a suit to block');
          newState.pendingAction = { type: 'high_priestess_suit' };
          return newState;
        }
      }
      
      case 3: {
        const drawCount = isWizard ? 5 : 2;
        const drawResult = drawMultipleCards(newState, drawCount);
        newState = drawResult.newState;
        newState.players[playerIdx] = {
          ...newState.players[playerIdx],
          hand: [...newState.players[playerIdx].hand, ...drawResult.cards],
        };
        setMessage(`The Empress: Drew ${drawCount} cards`);
        return endTurnWithDraw(newState);
      }
      
      case 4: {
        if (isWizard) {
          const losingSuits = getSuitsWhereOpponentLeads(newState, state.currentPlayer);
          if (losingSuits.length === 0) {
            setMessage('The Emperor: No suits where opponent leads');
            return endTurnWithDraw(newState);
          }
          setMessage('The Emperor: Take a card from a suit where opponent leads');
          newState.pendingAction = { type: 'emperor_take' };
          return newState;
        } else {
          setMessage('The Emperor: Choose a suit pile to swap with opponent');
          newState.pendingAction = { type: 'emperor_swap' };
          return newState;
        }
      }
      
      case 5: {
        const cardsInPlay = getAllCardsInPlay(newState);
        if (cardsInPlay.length === 0) {
          setMessage('No cards in play to halve');
          return endTurnWithDraw(newState);
        }
        setMessage('The Hierophant: Choose a card to halve its value');
        newState.pendingAction = { type: 'hierophant_halve' };
        return newState;
      }
      
      case 6: {
        if (isWizard) {
          setMessage(`The Lovers: Viewing opponent's hand - pick a card to take`);
          setShowOpponentHand(true);
          newState.pendingAction = { type: 'lovers_take' };
          return newState;
        } else {
          setMessage(`The Lovers: Viewing opponent's hand`);
          setShowOpponentHand(true);
          return endTurnWithDraw(newState);
        }
      }
      
      case 7: {
        if (isWizard) {
          const hand = [...newState.players[playerIdx].hand];
          const transformedHand: TarotCardType[] = hand.map(c => {
            if (isMinorArcana(c)) {
              const randomSuit = ALL_SUITS[Math.floor(Math.random() * ALL_SUITS.length)];
              return {
                ...c,
                rank: '7' as const,
                value: 7,
                suit: randomSuit,
                changedSuit: undefined,
              };
            }
            return c;
          });
          newState.players[playerIdx] = {
            ...newState.players[playerIdx],
            hand: transformedHand,
          };
          setMessage('The Chariot: All cards in hand are now 7s!');
          return endTurnWithDraw(newState);
        } else {
          const opponentHandSize = state.players[opponentIdx].hand.length;
          const myHandSize = newState.players[playerIdx].hand.length;
          const cardsToDraw = Math.max(0, opponentHandSize + 1 - myHandSize);
          
          const drawResult = drawMultipleCards(newState, cardsToDraw);
          newState = drawResult.newState;
          newState.players[playerIdx] = {
            ...newState.players[playerIdx],
            hand: [...newState.players[playerIdx].hand, ...drawResult.cards],
          };
          setMessage(`The Chariot: Drew ${drawResult.cards.length} cards`);
          return endTurnWithDraw(newState);
        }
      }
      
      case 8: {
        setMessage('Strength: Play 2 more cards this turn');
        newState.pendingAction = { type: 'strength_play', strengthPlaysRemaining: 2 };
        return newState;
      }
      
      case 9: {
        if (isWizard) {
          setMessage('The Hermit: Match a card number in another pile to draw 2');
          return endTurnWithDraw(newState);
        } else {
          newState.hermitTurnsRemaining = 4;
          setMessage('The Hermit: Major Arcana blocked for 2 turns');
          return endTurnWithDraw(newState);
        }
      }
      
      case 10: {
        if (isWizard) {
          const cardsToPlay: TarotCardType[] = [];
          for (let i = 0; i < 3 && newState.deck.length > 0; i++) {
            const topCard = newState.deck[newState.deck.length - 1];
            newState.deck = newState.deck.slice(0, -1);
            cardsToPlay.push(topCard);
          }
          
          for (const c of cardsToPlay) {
            if (isMinorArcana(c)) {
              newState = playMinorCard(c, newState, true);
            } else {
              newState.players[playerIdx] = {
                ...newState.players[playerIdx],
                hand: [...newState.players[playerIdx].hand, c],
              };
            }
          }
          setMessage(`Wheel of Fortune: Played ${cardsToPlay.length} cards from deck`);
          return endTurnWithDraw(newState);
        } else {
          if (newState.deck.length === 0) {
            setMessage('Wheel of Fortune: Deck is empty');
            return endTurnWithDraw(newState);
          }
          const bottomCard = newState.deck[0];
          newState.deck = newState.deck.slice(1);
          
          if (isMinorArcana(bottomCard)) {
            newState = playMinorCard(bottomCard, newState, true);
            setMessage(`Wheel of Fortune: Played ${getCardDisplayName(bottomCard)}`);
          } else {
            newState.players[playerIdx] = {
              ...newState.players[playerIdx],
              hand: [...newState.players[playerIdx].hand, bottomCard],
            };
            setMessage(`Wheel of Fortune: Added ${getCardDisplayName(bottomCard)} to hand`);
          }
          return endTurnWithDraw(newState);
        }
      }
      
      case 11: {
        if (isWizard) {
          const opponentHand = newState.players[opponentIdx].hand;
          if (opponentHand.length > 3) {
            const toDiscard = opponentHand.slice(3);
            newState.discard = [...newState.discard, ...toDiscard];
            newState.players[opponentIdx] = {
              ...newState.players[opponentIdx],
              hand: opponentHand.slice(0, 3),
            };
          }
          setMessage('Justice: Opponent discards down to 3 cards');
          return endTurnWithDraw(newState);
        } else {
          newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
          
          for (let i = 0; i < 2; i++) {
            const hand = newState.players[i].hand;
            if (hand.length > 3) {
              const toDiscard = hand.slice(3);
              newState.discard = [...newState.discard, ...toDiscard];
              newState.players[i] = {
                ...newState.players[i],
                hand: hand.slice(0, 3),
              };
            }
          }
          setMessage('Justice: Both players discard down to 3 cards');
          return endTurnWithDraw(newState);
        }
      }
      
      case 12: {
        const opponentHand = [...newState.players[opponentIdx].hand];
        if (opponentHand.length >= 2) {
          const shuffled = shuffle(opponentHand);
          const discarded = shuffled.slice(0, 2);
          const remaining = opponentHand.filter(c => !discarded.some(d => d.id === c.id));
          
          newState.discard = [...newState.discard, ...discarded];
          newState.players[opponentIdx] = {
            ...newState.players[opponentIdx],
            hand: remaining,
          };
          setMessage(`The Hanged Man: Discarded 2 random cards from opponent`);
        } else {
          newState.discard = [...newState.discard, ...opponentHand];
          newState.players[opponentIdx] = {
            ...newState.players[opponentIdx],
            hand: [],
          };
          setMessage('The Hanged Man: Discarded all opponent cards');
        }
        return endTurnWithDraw(newState);
      }
      
      case 13: {
        if (isWizard) {
          const cardsInPlay = getAllCardsInPlay(newState);
          const hasPersistent = newState.persistentMajorArcana.length > 0;
          if (cardsInPlay.length === 0 && !hasPersistent) {
            setMessage('Death: No cards in play to discard');
            return endTurnWithDraw(newState);
          }
          setMessage('Death: Choose a card in play to discard (including Major Arcana)');
          newState.pendingAction = { type: 'death_discard_major' };
          return newState;
        } else {
          const cardsInPlay = getAllCardsInPlay(newState);
          if (cardsInPlay.length === 0) {
            setMessage('Death: No cards in play to discard');
            return endTurnWithDraw(newState);
          }
          setMessage('Death: Choose a card in play to discard');
          newState.pendingAction = { type: 'death_discard' };
          return newState;
        }
      }
      
      case 14: {
        if (isWizard) {
          setMessage('Temperance: Choose a pile to swap with opponent');
          newState.pendingAction = { type: 'temperance_swap' };
          return newState;
        } else {
          const losingSuits = getSuitsWhereOpponentLeads(newState, state.currentPlayer);
          if (losingSuits.length === 0) {
            setMessage('Temperance: No suits where opponent leads');
            return endTurnWithDraw(newState);
          }
          setMessage('Temperance: Choose a card from a suit where opponent leads');
          newState.pendingAction = { type: 'temperance_take' };
          return newState;
        }
      }
      
      case 15: {
        if (isWizard) {
          const cardsInPlay = getAllCardsInPlay(newState);
          if (cardsInPlay.length === 0) {
            setMessage('The Devil: No cards in play to double');
            return endTurnWithDraw(newState);
          }
          setMessage('The Devil: Choose a card to double its value');
          newState.pendingAction = { type: 'devil_double' };
          return newState;
        } else {
          const tempHand = newState.players[playerIdx].hand;
          newState.players[playerIdx] = {
            ...newState.players[playerIdx],
            hand: newState.players[opponentIdx].hand,
          };
          newState.players[opponentIdx] = {
            ...newState.players[opponentIdx],
            hand: tempHand,
          };
          setMessage('The Devil: Hands swapped!');
          return endTurnWithDraw(newState);
        }
      }
      
      case 16: {
        if (isWizard) {
          setMessage('The Tower: Now active - play Major Arcana to any pile for half value');
          return endTurnWithDraw(newState);
        } else {
          const cardsInPlay = getAllCardsInPlay(newState);
          if (cardsInPlay.length === 0) {
            setMessage('The Tower: No cards in play to double');
            return endTurnWithDraw(newState);
          }
          setMessage('The Tower: Choose a card to double its value');
          newState.pendingAction = { type: 'tower_double' };
          return newState;
        }
      }
      
      case 17: {
        if (isWizard) {
          setMessage('The Star: Now active - play minor cards to any pile for half value');
          return endTurnWithDraw(newState);
        } else {
          const minorCards = newState.players[playerIdx].hand.filter(isMinorArcana);
          if (minorCards.length === 0) {
            setMessage('The Star: No minor arcana cards to modify');
            return endTurnWithDraw(newState);
          }
          setMessage('The Star: Choose a card, then a new suit');
          newState.pendingAction = { type: 'star_suit' };
          return newState;
        }
      }
      
      case 18: {
        if (isWizard) {
          setMessage('The Moon: Now active - draw a card when you discard');
          return endTurnWithDraw(newState);
        } else {
          newState.targetToWin = Math.max(1, newState.targetToWin - 1);
          setMessage(`The Moon: Target is now ${newState.targetToWin}`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins with exactly ${newState.targetToWin} more in ${winResult.suit}!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          return endTurnWithDraw(newState);
        }
      }
      
      case 19: {
        if (isWizard) {
          setMessage('The Sun: Now active - play an extra card each turn');
          return endTurnWithDraw(newState);
        } else {
          newState.targetToWin = newState.targetToWin + 1;
          setMessage(`The Sun: Target is now ${newState.targetToWin}`);
          return endTurnWithDraw(newState);
        }
      }
      
      case 20: {
        setMessage('Judgement: Choose a suit to discard all cards');
        newState.pendingAction = { type: 'judgment_suit' };
        return newState;
      }
      
      case 21: {
        if (isWizard) {
          setMessage('The World: Now active - draw 1 extra card each turn');
          return endTurnWithDraw(newState);
        } else {
          if (newState.discard.length === 0) {
            setMessage('The World: Discard pile is empty');
            return endTurnWithDraw(newState);
          }
          setMessage('The World: Choose a card from the discard pile');
          newState.pendingAction = { type: 'world_pick' };
          return newState;
        }
      }
      
      default:
        return endTurnWithDraw(newState);
    }
  }, [endTurnWithDraw, playMinorCard]);

  const handlePlayCard = useCallback((card: TarotCardType) => {
    if (gameState.pendingAction?.type === 'strength_play') {
      if (isMinorArcana(card)) {
        setGameState(prev => {
          let newState = playMinorCard(card, prev, true);
          const remaining = (prev.pendingAction?.strengthPlaysRemaining || 1) - 1;
          
          if (remaining > 0) {
            newState.pendingAction = { type: 'strength_play', strengthPlaysRemaining: remaining };
            setMessage(`Strength: Play ${remaining} more card(s)`);
          } else {
            newState.pendingAction = undefined;
            newState = endTurnWithDraw(newState);
            setMessage(`Player ${newState.currentPlayer}'s turn`);
          }
          return newState;
        });
      } else if (isMajorArcana(card)) {
        if (gameState.ruleSet === 'wizard' && card.number > 0 && !canPlayMajorFree(gameState, gameState.currentPlayer)) {
          const playerIdx = gameState.currentPlayer - 1;
          const playerHand = gameState.players[playerIdx].hand.filter(c => c.id !== card.id);
          if (!canPayMajorArcanaCost(playerHand, card.number, gameState.ruleSet)) {
            setMessage(`Not enough numeric cards to pay cost of ${card.number}!`);
            return;
          }
          setMessage(`Select numeric cards totaling ${card.number} or more to discard`);
          setSelectedForWizardCost(new Set());
          setGameState(prev => ({
            ...prev,
            pendingAction: { 
              type: 'wizard_major_cost', 
              majorCardToPlay: card,
              strengthPlaysRemaining: prev.pendingAction?.strengthPlaysRemaining
            },
          }));
          return;
        }
        setGameState(prev => {
          let newState = handleMajorArcana(card, { ...prev, pendingAction: undefined });
          const remaining = (prev.pendingAction?.strengthPlaysRemaining || 1) - 1;
          
          if (remaining > 0 && !newState.pendingAction) {
            newState.pendingAction = { type: 'strength_play', strengthPlaysRemaining: remaining };
            setMessage(`Strength: Play ${remaining} more card(s)`);
          }
          return newState;
        });
      }
      return;
    }
    
    if (isMinorArcana(card)) {
      setGameState(prev => {
        const newState = playMinorCard(card, prev);
        if (!newState.pendingAction) {
          setMessage(`Player ${newState.currentPlayer}'s turn`);
        }
        return newState;
      });
    } else if (isMajorArcana(card)) {
      if (gameState.ruleSet === 'wizard' && card.number > 0 && !canPlayMajorFree(gameState, gameState.currentPlayer)) {
        const playerIdx = gameState.currentPlayer - 1;
        if (!canPayMajorArcanaCost(gameState.players[playerIdx].hand.filter(c => c.id !== card.id), card.number, gameState.ruleSet)) {
          setMessage(`Not enough numeric cards to pay cost of ${card.number}!`);
          return;
        }
        setMessage(`Select numeric cards totaling ${card.number} or more to discard`);
        setSelectedForWizardCost(new Set());
        setGameState(prev => ({
          ...prev,
          pendingAction: { type: 'wizard_major_cost', majorCardToPlay: card },
        }));
        return;
      }
      setGameState(prev => handleMajorArcana(card, prev));
    }
    
    setSelectedCard(null);
  }, [gameState.pendingAction, gameState.ruleSet, gameState.currentPlayer, gameState.players, playMinorCard, handleMajorArcana, endTurnWithDraw]);

  const handlePass = useCallback(() => {
    if (gameState.pendingAction?.type === 'strength_play') {
      setGameState(prev => {
        let newState: GameState = { ...prev, pendingAction: undefined, extraPlaysUsedThisTurn: 0 };
        newState.gameLog = [...newState.gameLog, { 
          player: prev.currentPlayer, 
          action: 'pass', 
          message: 'Passed (Strength)', 
          timestamp: Date.now() 
        }];
        newState = endTurnWithDraw(newState);
        newState.extraPlaysUsedThisTurn = 0;
        setMessage(`Player ${newState.currentPlayer}'s turn`);
        return newState;
      });
      return;
    }
    
    setGameState(prev => {
      let newState: GameState = { ...prev, extraPlaysUsedThisTurn: 0 };
      newState.gameLog = [...newState.gameLog, { 
        player: prev.currentPlayer, 
        action: 'pass', 
        message: 'Passed', 
        timestamp: Date.now() 
      }];
      newState = endTurnWithDraw(newState);
      newState.extraPlaysUsedThisTurn = 0;
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
    
    setSelectedCard(null);
  }, [gameState.pendingAction, endTurnWithDraw]);

  const handleDaughterChoice = useCallback((choice: 1 | 10) => {
    setGameState(prev => {
      if (prev.pendingAction?.type === 'opening_daughter_choice' && prev.pendingAction.card?.type === 'minor') {
        const cardWithChoice: MinorArcanaCard = { 
          ...prev.pendingAction.card, 
          daughterChoice: choice,
          value: choice
        };
        const playerKey = prev.pendingAction.openingPlayerKey || (prev.currentPlayer === 1 ? 'player1' : 'player2');
        
        let newState: GameState = { ...prev, pendingAction: undefined };
        
        newState.openingCards = {
          ...newState.openingCards,
          [playerKey]: cardWithChoice,
        };
        
        if (prev.currentPlayer === 1) {
          newState.currentPlayer = 2;
          setMessage('Player 2: Select a suit card for the opening round');
          return newState;
        } else {
          const p1Card = newState.openingCards.player1;
          const p2Card = newState.openingCards.player2;
          
          let firstPlayer: 1 | 2 = 1;
          
          if (p1Card && p2Card && p1Card.type === 'minor' && p2Card.type === 'minor') {
            const p1Value = p1Card.rank === 'Daughter' ? (p1Card.daughterChoice || 1) : p1Card.value;
            const p2Value = p2Card.rank === 'Daughter' ? (p2Card.daughterChoice || 1) : p2Card.value;
            firstPlayer = p1Value >= p2Value ? 1 : 2;
            setMessage(`${firstPlayer === 1 ? 'Player 1' : 'Player 2'} goes first!`);
          } else if (!p1Card) {
            firstPlayer = 1;
            setMessage('Player 1 goes first (no suit card)');
          } else if (!p2Card) {
            firstPlayer = 2;
            setMessage('Player 2 goes first (no suit card)');
          }
          
          if (p1Card && p1Card.type === 'minor') {
            newState.piles = { ...newState.piles };
            const suit = getEffectiveSuit(p1Card);
            newState.piles[suit] = {
              ...newState.piles[suit],
              player1: [...newState.piles[suit].player1, p1Card],
            };
          }
          if (p2Card && p2Card.type === 'minor') {
            newState.piles = { ...newState.piles };
            const suit = getEffectiveSuit(p2Card);
            newState.piles[suit] = {
              ...newState.piles[suit],
              player2: [...newState.piles[suit].player2, p2Card],
            };
          }
          
          const draw1 = drawCard(newState);
          if (draw1.card) {
            newState.deck = draw1.newState.deck;
            newState.discard = draw1.newState.discard;
            newState.players[0] = {
              ...newState.players[0],
              hand: [...newState.players[0].hand, draw1.card],
            };
          }
          
          const draw2 = drawCard(newState);
          if (draw2.card) {
            newState.deck = draw2.newState.deck;
            newState.discard = draw2.newState.discard;
            newState.players[1] = {
              ...newState.players[1],
              hand: [...newState.players[1].hand, draw2.card],
            };
          }
          
          newState.currentPlayer = firstPlayer;
          newState.phase = 'playing';
          return newState;
        }
      }
      
      if (!prev.pendingAction?.card || prev.pendingAction.card.type !== 'minor') return prev;
      
      const cardToUpdate = prev.pendingAction.card;
      let newState: GameState = { ...prev, pendingAction: undefined };
      const playerKey = prev.currentPlayer === 1 ? 'player1' : 'player2';
      const suit = getEffectiveSuit(cardToUpdate);
      
      newState.piles = { ...newState.piles };
      newState.piles[suit] = {
        ...newState.piles[suit],
        [playerKey]: newState.piles[suit][playerKey].map(c =>
          c.id === cardToUpdate.id ? { ...c, daughterChoice: choice } : c
        ),
      };
      
      const winResult = checkWinCondition(newState);
      if (winResult) {
        newState.phase = 'gameOver';
        newState.winner = winResult.winner;
        newState.winningMessage = `Player ${winResult.winner} wins!`;
        setMessage(newState.winningMessage);
        return newState;
      }
      
      return checkExtraPlaysOrDraw(newState);
    });
  }, [checkExtraPlaysOrDraw]);

  const handleSuitSelection = useCallback((suit: Suit) => {
    setGameState(prev => {
      if (!prev.pendingAction) return prev;
      
      let newState: GameState = { ...prev, pendingAction: undefined };
      
      switch (prev.pendingAction.type) {
        case 'high_priestess_suit':
          newState.blockedSuit = { suit, turnsRemaining: 4 };
          setMessage(`${suit} is blocked for 4 turns`);
          break;
          
        case 'emperor_swap': {
          if (isPileProtected(prev, suit, 1) || isPileProtected(prev, suit, 2)) {
            setMessage(`That pile is protected by Mother!`);
            return { ...prev };
          }
          const temp = newState.piles[suit].player1;
          newState.piles = { ...newState.piles };
          newState.piles[suit] = {
            player1: newState.piles[suit].player2,
            player2: temp,
          };
          setMessage(`Swapped ${suit} piles`);
          break;
        }
          
        case 'judgment_suit': {
          newState.piles = { ...newState.piles };
          newState.discard = [
            ...newState.discard,
            ...newState.piles[suit].player1,
            ...newState.piles[suit].player2,
          ];
          newState.piles[suit] = { player1: [], player2: [] };
          newState.protectedPiles = newState.protectedPiles.filter(p => p.suit !== suit);
          setMessage(`Discarded all ${suit} cards`);
          break;
        }
        
        case 'temperance_swap': {
          if (isPileProtected(prev, suit, 1) || isPileProtected(prev, suit, 2)) {
            setMessage(`That pile is protected by Mother!`);
            return { ...prev };
          }
          const temp = newState.piles[suit].player1;
          newState.piles = { ...newState.piles };
          newState.piles[suit] = {
            player1: newState.piles[suit].player2,
            player2: temp,
          };
          setMessage(`Temperance: Swapped ${suit} piles`);
          break;
        }
        
        case 'minor_3_move': {
          const cardToMove = prev.pendingAction.cardToModify;
          if (!cardToMove) return prev;
          
          const playerIdx = prev.currentPlayer - 1;
          const playerKey = prev.currentPlayer === 1 ? 'player1' : 'player2';
          const currentSuit = getEffectiveSuit(cardToMove);
          
          if (currentSuit === suit) {
            setMessage('Must choose a different pile');
            return prev;
          }
          
          newState.piles = { ...newState.piles };
          newState.piles[currentSuit] = {
            ...newState.piles[currentSuit],
            [playerKey]: newState.piles[currentSuit][playerKey].filter(c => c.id !== cardToMove.id),
          };
          
          const movedCard: MinorArcanaCard = { ...cardToMove, inNonMatchingPile: true, changedSuit: suit };
          newState.piles[suit] = {
            ...newState.piles[suit],
            [playerKey]: [...newState.piles[suit][playerKey], movedCard],
          };
          
          setMessage(`Moved ${getCardDisplayName(cardToMove)} to ${suit} (half value)`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          return checkExtraPlaysOrDraw(newState);
        }
        
        default:
          return prev;
      }
      
      newState = endTurnWithDraw(newState);
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
  }, [endTurnWithDraw, checkExtraPlaysOrDraw]);

  const handleCardInPlaySelection = useCallback((cardInfo: { card: MinorArcanaCard; suit: Suit; player: 1 | 2 }) => {
    setGameState(prev => {
      if (!prev.pendingAction) return prev;
      
      const playerKey = cardInfo.player === 1 ? 'player1' : 'player2';
      
      switch (prev.pendingAction.type) {
        case 'hierophant_halve': {
          if (isPileProtected(prev, cardInfo.suit, cardInfo.player) && 
              cardInfo.player !== prev.currentPlayer) {
            setMessage('That pile is protected!');
            return prev;
          }
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState.piles = { ...newState.piles };
          newState.piles[cardInfo.suit] = {
            ...newState.piles[cardInfo.suit],
            [playerKey]: newState.piles[cardInfo.suit][playerKey].map(c =>
              c.id === cardInfo.card.id ? { ...c, halved: true } : c
            ),
          };
          setMessage(`Halved ${getCardDisplayName(cardInfo.card)}`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          newState = endTurnWithDraw(newState);
          setMessage(`Player ${newState.currentPlayer}'s turn`);
          return newState;
        }
        
        case 'death_discard': {
          if (isPileProtected(prev, cardInfo.suit, cardInfo.player) && 
              cardInfo.player !== prev.currentPlayer) {
            setMessage('That pile is protected!');
            return prev;
          }
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState.piles = { ...newState.piles };
          newState.piles[cardInfo.suit] = {
            ...newState.piles[cardInfo.suit],
            [playerKey]: newState.piles[cardInfo.suit][playerKey].filter(c => c.id !== cardInfo.card.id),
          };
          newState.discard = [...newState.discard, cardInfo.card];
          
          if (cardInfo.card.rank === 'Mother') {
            newState.protectedPiles = newState.protectedPiles.filter(
              p => !(p.suit === cardInfo.suit && p.player === cardInfo.player)
            );
          }
          setMessage(`Discarded ${getCardDisplayName(cardInfo.card)}`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          newState = endTurnWithDraw(newState);
          setMessage(`Player ${newState.currentPlayer}'s turn`);
          return newState;
        }
        
        case 'tower_double': {
          if (isPileProtected(prev, cardInfo.suit, cardInfo.player) && 
              cardInfo.player !== prev.currentPlayer) {
            setMessage('That pile is protected!');
            return prev;
          }
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState.piles = { ...newState.piles };
          newState.piles[cardInfo.suit] = {
            ...newState.piles[cardInfo.suit],
            [playerKey]: newState.piles[cardInfo.suit][playerKey].map(c =>
              c.id === cardInfo.card.id ? { ...c, doubled: true } : c
            ),
          };
          setMessage(`Doubled ${getCardDisplayName(cardInfo.card)}`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          newState = endTurnWithDraw(newState);
          setMessage(`Player ${newState.currentPlayer}'s turn`);
          return newState;
        }
        
        case 'temperance_take': {
          const losingSuits = getSuitsWhereOpponentLeads(prev, prev.currentPlayer);
          if (!losingSuits.includes(cardInfo.suit)) {
            setMessage('Must choose from a suit where opponent leads');
            return prev;
          }
          
          const opponentKey = prev.currentPlayer === 1 ? 'player2' : 'player1';
          const myKey = prev.currentPlayer === 1 ? 'player1' : 'player2';
          
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState.piles = { ...newState.piles };
          newState.piles[cardInfo.suit] = {
            ...newState.piles[cardInfo.suit],
            [opponentKey]: newState.piles[cardInfo.suit][opponentKey].filter(c => c.id !== cardInfo.card.id),
            [myKey]: [...newState.piles[cardInfo.suit][myKey], cardInfo.card],
          };
          setMessage(`Took ${getCardDisplayName(cardInfo.card)}`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          newState = endTurnWithDraw(newState);
          setMessage(`Player ${newState.currentPlayer}'s turn`);
          return newState;
        }
        
        case 'emperor_take': {
          const losingSuits = getSuitsWhereOpponentLeads(prev, prev.currentPlayer);
          if (!losingSuits.includes(cardInfo.suit)) {
            setMessage('Must choose from a suit where opponent leads');
            return prev;
          }
          
          const opponentKey = prev.currentPlayer === 1 ? 'player2' : 'player1';
          const myKey = prev.currentPlayer === 1 ? 'player1' : 'player2';
          
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState.piles = { ...newState.piles };
          newState.piles[cardInfo.suit] = {
            ...newState.piles[cardInfo.suit],
            [opponentKey]: newState.piles[cardInfo.suit][opponentKey].filter(c => c.id !== cardInfo.card.id),
            [myKey]: [...newState.piles[cardInfo.suit][myKey], cardInfo.card],
          };
          setMessage(`The Emperor: Took ${getCardDisplayName(cardInfo.card)}`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          newState = endTurnWithDraw(newState);
          setMessage(`Player ${newState.currentPlayer}'s turn`);
          return newState;
        }
        
        case 'devil_double': {
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState.piles = { ...newState.piles };
          newState.piles[cardInfo.suit] = {
            ...newState.piles[cardInfo.suit],
            [playerKey]: newState.piles[cardInfo.suit][playerKey].map(c =>
              c.id === cardInfo.card.id ? { ...c, doubled: true } : c
            ),
          };
          setMessage(`The Devil: Doubled ${getCardDisplayName(cardInfo.card)}`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          newState = endTurnWithDraw(newState);
          setMessage(`Player ${newState.currentPlayer}'s turn`);
          return newState;
        }
        
        case 'minor_3_move': {
          if (cardInfo.player !== prev.currentPlayer) {
            setMessage('Can only move your own cards');
            return prev;
          }
          setMessage('Choose a pile to move the card to');
          return {
            ...prev,
            pendingAction: { 
              type: 'minor_3_move', 
              card: cardInfo.card,
              cardToModify: cardInfo.card
            }
          };
        }
        
        case 'minor_8_increase': {
          if (cardInfo.player !== prev.currentPlayer) {
            setMessage('Can only increase your own cards');
            return prev;
          }
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState.piles = { ...newState.piles };
          newState.piles[cardInfo.suit] = {
            ...newState.piles[cardInfo.suit],
            [playerKey]: newState.piles[cardInfo.suit][playerKey].map(c =>
              c.id === cardInfo.card.id ? { ...c, increasedValue: (c.increasedValue || 0) + 1 } : c
            ),
          };
          
          newState.gameLog = [...newState.gameLog, { 
            player: prev.currentPlayer, 
            action: 'effect', 
            message: `8 effect: Increased ${getCardDisplayName(cardInfo.card)} by 1`,
            card: cardInfo.card,
            timestamp: Date.now() 
          }];
          
          setMessage(`Increased ${getCardDisplayName(cardInfo.card)} by 1`);
          
          const winResult = checkWinCondition(newState);
          if (winResult) {
            newState.phase = 'gameOver';
            newState.winner = winResult.winner;
            newState.winningMessage = `Player ${winResult.winner} wins!`;
            setMessage(newState.winningMessage);
            return newState;
          }
          
          return checkExtraPlaysOrDraw(newState);
        }
        
        default:
          return prev;
      }
    });
  }, [endTurnWithDraw, checkExtraPlaysOrDraw]);

  const handleWandsSubtract = useCallback((cardInfo: { card: MinorArcanaCard; suit: Suit; player: 1 | 2 }) => {
    setGameState(prev => {
      if (prev.pendingAction?.type !== 'wands_subtract') return prev;
      
      const playerKey = cardInfo.player === 1 ? 'player1' : 'player2';
      
      let newState: GameState = { ...prev, pendingAction: undefined };
      newState.piles = { ...newState.piles };
      
      const currentValue = cardInfo.card.wandsReduction || 0;
      
      newState.piles[cardInfo.suit] = {
        ...newState.piles[cardInfo.suit],
        [playerKey]: newState.piles[cardInfo.suit][playerKey].map(c =>
          c.id === cardInfo.card.id ? { ...c, wandsReduction: currentValue + 1 } : c
        ),
      };
      
      const wandsPlayer = prev.pendingAction.wandsSubtractPlayer;
      
      newState.gameLog = [...newState.gameLog, { 
        player: wandsPlayer || prev.currentPlayer, 
        action: 'effect', 
        message: `Wands bonus: Reduced ${getCardDisplayName(cardInfo.card)} by 1`,
        card: cardInfo.card,
        timestamp: Date.now() 
      }];
      
      setMessage(`Reduced ${getCardDisplayName(cardInfo.card)} by 1`);
      
      const winResult = checkWinCondition(newState);
      if (winResult) {
        newState.phase = 'gameOver';
        newState.winner = winResult.winner;
        newState.winningMessage = `Player ${winResult.winner} wins!`;
        setMessage(newState.winningMessage);
        return newState;
      }
      
      newState.currentPlayer = prev.currentPlayer === 1 ? 2 : 1;
      newState.lastPlayedMajor = undefined;
      newState.canCancelWithMagician = false;
      newState.extraPlaysUsedThisTurn = 0;
      
      if (newState.currentPlayer === 2) {
        newState.lastOpponentPlay = undefined;
        newState.lastOpponentDraw = undefined;
      }
      
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
  }, []);

  const handleFoolDiscard = useCallback(() => {
    setGameState(prev => {
      const playerIdx = prev.currentPlayer - 1;
      const discardCount = selectedForDiscard.size;
      
      let newState: GameState = { ...prev, pendingAction: undefined };
      newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
      
      const discardedCards = newState.players[playerIdx].hand.filter(c => selectedForDiscard.has(c.id));
      newState.discard = [...newState.discard, ...discardedCards];
      newState.players[playerIdx] = {
        ...newState.players[playerIdx],
        hand: newState.players[playerIdx].hand.filter(c => !selectedForDiscard.has(c.id)),
      };
      
      const drawResult = drawMultipleCards(newState, discardCount);
      newState = drawResult.newState;
      newState.players[playerIdx] = {
        ...newState.players[playerIdx],
        hand: [...newState.players[playerIdx].hand, ...drawResult.cards],
      };
      
      setSelectedForDiscard(new Set());
      setMessage(`Discarded ${discardCount}, drew ${drawResult.cards.length}`);
      
      newState = endTurnWithDraw(newState);
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
  }, [selectedForDiscard, endTurnWithDraw]);

  const handleLoversTake = useCallback((card: TarotCardType) => {
    setGameState(prev => {
      if (prev.pendingAction?.type !== 'lovers_take') return prev;
      
      const playerIdx = prev.currentPlayer - 1;
      const opponentIdx = 1 - playerIdx;
      
      let newState: GameState = { ...prev, pendingAction: undefined };
      newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
      
      newState.players[opponentIdx] = {
        ...newState.players[opponentIdx],
        hand: newState.players[opponentIdx].hand.filter(c => c.id !== card.id),
      };
      
      newState.players[playerIdx] = {
        ...newState.players[playerIdx],
        hand: [...newState.players[playerIdx].hand, card],
      };
      
      newState.gameLog = [...newState.gameLog, { 
        player: prev.currentPlayer, 
        action: 'effect', 
        message: `The Lovers: Took ${getCardDisplayName(card)} from opponent`, 
        card,
        timestamp: Date.now() 
      }];
      
      setShowOpponentHand(false);
      newState = endTurnWithDraw(newState);
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
  }, [endTurnWithDraw]);

  const handleMinor6Increase = useCallback((card: TarotCardType) => {
    if (!isMinorArcana(card)) return;
    
    setGameState(prev => {
      if (prev.pendingAction?.type !== 'minor_6_increase') return prev;
      
      const playerIdx = prev.currentPlayer - 1;
      
      let newState: GameState = { ...prev, pendingAction: undefined };
      newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
      
      newState.players[playerIdx] = {
        ...newState.players[playerIdx],
        hand: newState.players[playerIdx].hand.map(c =>
          c.id === card.id && isMinorArcana(c) 
            ? { ...c, increasedValue: (c.increasedValue || 0) + 1 } 
            : c
        ),
      };
      
      newState.gameLog = [...newState.gameLog, { 
        player: prev.currentPlayer, 
        action: 'effect', 
        message: `6 effect: Increased ${getCardDisplayName(card)} by 1`, 
        timestamp: Date.now() 
      }];
      
      return checkExtraPlaysOrDraw(newState);
    });
  }, [checkExtraPlaysOrDraw]);

  const handleDeathDiscardMajor = useCallback((card: MajorArcanaCard | MinorArcanaCard, cardType: 'minor' | 'major', suit?: Suit, player?: 1 | 2) => {
    setGameState(prev => {
      if (prev.pendingAction?.type !== 'death_discard_major') return prev;
      
      let newState: GameState = { ...prev, pendingAction: undefined };
      
      if (cardType === 'major') {
        const persistentIdx = newState.persistentMajorArcana.findIndex(p => p.card.id === card.id);
        if (persistentIdx !== -1) {
          const removed = newState.persistentMajorArcana[persistentIdx];
          newState.persistentMajorArcana = newState.persistentMajorArcana.filter((_, i) => i !== persistentIdx);
          newState.discard = [...newState.discard, removed.card];
          setMessage(`Death: Discarded ${removed.card.name}`);
        }
      } else if (suit && player) {
        const playerKey = player === 1 ? 'player1' : 'player2';
        newState.piles = { ...newState.piles };
        newState.piles[suit] = {
          ...newState.piles[suit],
          [playerKey]: newState.piles[suit][playerKey].filter(c => c.id !== card.id),
        };
        newState.discard = [...newState.discard, card];
        
        if (isMinorArcana(card) && card.rank === 'Mother') {
          newState.protectedPiles = newState.protectedPiles.filter(
            p => !(p.suit === suit && p.player === player)
          );
        }
        setMessage(`Death: Discarded ${getCardDisplayName(card)}`);
      }
      
      const winResult = checkWinCondition(newState);
      if (winResult) {
        newState.phase = 'gameOver';
        newState.winner = winResult.winner;
        newState.winningMessage = `Player ${winResult.winner} wins!`;
        setMessage(newState.winningMessage);
        return newState;
      }
      
      newState = endTurnWithDraw(newState);
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
  }, [endTurnWithDraw]);

  const handleWizardCostConfirm = useCallback(() => {
    setGameState(prev => {
      if (prev.pendingAction?.type !== 'wizard_major_cost' || !prev.pendingAction.majorCardToPlay) {
        return prev;
      }
      
      const majorCard = prev.pendingAction.majorCardToPlay;
      const playerIdx = prev.currentPlayer - 1;
      
      const selectedCards = prev.players[playerIdx].hand.filter(c => 
        selectedForWizardCost.has(c.id)
      );
      
      const totalValue = selectedCards.reduce((sum, c) => sum + getWizardCostValue(c), 0);
      
      if (totalValue < majorCard.number) {
        setMessage(`Need ${majorCard.number}, selected only ${totalValue}`);
        return prev;
      }
      
      const hasFiveCard = selectedCards.some(c => isMinorArcana(c) && c.rank === '5');
      
      let newState: GameState = { ...prev, pendingAction: undefined };
      newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
      newState.players[playerIdx] = {
        ...newState.players[playerIdx],
        hand: newState.players[playerIdx].hand.filter(c => !selectedForWizardCost.has(c.id)),
      };
      
      newState.discard = [...newState.discard, ...selectedCards];
      
      const costLogMessage = `Discarded ${selectedCards.map(c => getCardDisplayName(c)).join(', ')} (cost: ${totalValue}) to play ${majorCard.name}`;
      newState.gameLog = [...newState.gameLog, { 
        player: prev.currentPlayer, 
        action: 'effect', 
        message: costLogMessage, 
        timestamp: Date.now() 
      }];
      
      setSelectedForWizardCost(new Set());
      
      const strengthRemaining = prev.pendingAction.strengthPlaysRemaining;
      
      newState = handleMajorArcana(majorCard, newState);
      
      if (hasFiveCard && !newState.pendingAction && newState.phase !== 'gameOver') {
        const hasPlayableMinor = newState.players[playerIdx].hand.some(c => 
          isMinorArcana(c) && !isSuitBlocked(newState, getEffectiveSuit(c))
        );
        if (hasPlayableMinor) {
          newState.pendingAction = { type: 'five_effect_play' };
          newState.gameLog = [...newState.gameLog, { 
            player: prev.currentPlayer, 
            action: 'effect', 
            message: '5 effect: You may play a minor arcana card',
            timestamp: Date.now() 
          }];
          setMessage('5 effect: Play a minor arcana card (or skip)');
          return newState;
        }
      }
      
      if (strengthRemaining && strengthRemaining > 1 && !newState.pendingAction) {
        newState.pendingAction = { type: 'strength_play', strengthPlaysRemaining: strengthRemaining - 1 };
        setMessage(`Strength: Play ${strengthRemaining - 1} more card(s)`);
      }
      
      return newState;
    });
  }, [selectedForWizardCost, handleMajorArcana]);

  const handleWorldPick = useCallback((card: TarotCardType) => {
    setGameState(prev => {
      if (prev.pendingAction?.type !== 'world_pick') return prev;
      
      const playerIdx = prev.currentPlayer - 1;
      let newState: GameState = { ...prev, pendingAction: undefined };
      
      newState.discard = prev.discard.filter(c => c.id !== card.id);
      newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
      newState.players[playerIdx] = {
        ...newState.players[playerIdx],
        hand: [...newState.players[playerIdx].hand, card],
      };
      
      setMessage(`The World: Drew ${getCardDisplayName(card)} from discard`);
      
      newState = endTurnWithDraw(newState);
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
  }, [endTurnWithDraw]);

  const handleStarSuitChange = useCallback((cardId: string, newSuit: Suit) => {
    setGameState(prev => {
      const playerIdx = prev.currentPlayer - 1;
      let newState: GameState = { ...prev, pendingAction: undefined };
      
      const cardToPlay = newState.players[playerIdx].hand.find(c => c.id === cardId);
      if (!cardToPlay || !isMinorArcana(cardToPlay)) {
        return prev;
      }
      
      const modifiedCard: MinorArcanaCard = { ...cardToPlay, changedSuit: newSuit };
      
      newState.players = [...newState.players] as [typeof newState.players[0], typeof newState.players[1]];
      newState.players[playerIdx] = {
        ...newState.players[playerIdx],
        hand: newState.players[playerIdx].hand.filter(c => c.id !== cardId),
      };
      
      setMessage(`The Star: Playing ${getCardDisplayName(modifiedCard)}`);
      
      newState = playMinorCard(modifiedCard, newState, false);
      
      return newState;
    });
  }, [playMinorCard]);

  const handleCancelWithMagician = useCallback(() => {
    setGameState(prev => {
      const opponentIdx = prev.currentPlayer === 1 ? 1 : 0;
      const magicianCard = prev.players[opponentIdx].hand.find(
        c => c.type === 'major' && c.number === 1
      );
      
      if (!magicianCard || !prev.lastPlayedMajor) return prev;
      
      const updatedPlayers = [...prev.players] as [typeof prev.players[0], typeof prev.players[1]];
      updatedPlayers[opponentIdx] = {
        ...prev.players[opponentIdx],
        hand: prev.players[opponentIdx].hand.filter(c => c.id !== magicianCard.id),
      };
      
      let newState: GameState = { 
        ...prev,
        players: updatedPlayers,
        discard: [...prev.discard, magicianCard],
        pendingAction: undefined,
        canCancelWithMagician: false,
      };
      
      setMessage('The Magician cancelled the effect!');
      newState = endTurnWithDraw(newState);
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      return newState;
    });
  }, [endTurnWithDraw]);

  const handleNewGame = useCallback((ruleSet: RuleSet = gameState.ruleSet) => {
    setGameState(createInitialState(ruleSet));
    setSelectedCard(null);
    setMessage('Select a suit card for the opening round');
    setSelectedForDiscard(new Set());
    setSelectedForWizardCost(new Set());
    setShowOpponentHand(false);
    setIsAIThinking(false);
    setShowGameLog(false);
    setShowDiscardPile(false);
  }, [gameState.ruleSet]);

  const handleBackToMenu = useCallback(() => {
    setGameMode('select');
    handleNewGame('apprentice');
  }, [handleNewGame]);

  const selectGameMode = useCallback((mode: 'human' | 'ai') => {
    setPendingGameMode(mode);
    setGameMode('selectRuleSet');
  }, []);

  const startGame = useCallback((ruleSet: RuleSet) => {
    setGameMode(pendingGameMode);
    handleNewGame(ruleSet);
  }, [handleNewGame, pendingGameMode]);

  useEffect(() => {
    if (!isAITurn || isAIThinking || gameState.phase === 'gameOver') return;

    const runAITurn = async () => {
      setIsAIThinking(true);
      await new Promise(resolve => setTimeout(resolve, 800));

      if (gameState.phase === 'opening') {
        const aiHand = gameState.players[1].hand;
        const minorCards = aiHand.filter(isMinorArcana) as MinorArcanaCard[];
        
        if (minorCards.length > 0) {
          const card = minorCards[Math.floor(Math.random() * minorCards.length)];
          handleOpeningCardSelect(card);
        } else {
          handleSkipOpening();
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'daughter_choice' || 
          gameState.pendingAction?.type === 'opening_daughter_choice') {
        const choice = getAIDaughterChoice(gameState);
        handleDaughterChoice(choice);
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'high_priestess_suit' || 
          gameState.pendingAction?.type === 'emperor_swap' || 
          gameState.pendingAction?.type === 'judgment_suit') {
        const suit = getAISuitSelection(gameState, gameState.pendingAction.type);
        handleSuitSelection(suit);
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'hierophant_halve' ||
          gameState.pendingAction?.type === 'death_discard' ||
          gameState.pendingAction?.type === 'tower_double' ||
          gameState.pendingAction?.type === 'temperance_take') {
        const selection = getAICardInPlaySelection(gameState, gameState.pendingAction.type);
        if (selection) {
          handleCardInPlaySelection(selection);
        } else {
          setGameState(prev => ({ ...prev, pendingAction: undefined }));
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'death_discard_major') {
        const cardsInPlayNow = getAllCardsInPlay(gameState);
        const opponentMinorCards = cardsInPlayNow.filter(c => 
          c.player === 1 && !isPileProtected(gameState, c.suit, 1)
        );
        const opponentPersistentMajors = gameState.persistentMajorArcana.filter(p => p.player === 1);
        
        if (opponentPersistentMajors.length > 0) {
          handleDeathDiscardMajor(opponentPersistentMajors[0].card, 'major');
        } else if (opponentMinorCards.length > 0) {
          const bestCard = opponentMinorCards.sort((a, b) => b.card.value - a.card.value)[0];
          handleDeathDiscardMajor(bestCard.card, 'minor', bestCard.suit, bestCard.player);
        } else if (cardsInPlayNow.length > 0) {
          const anyCard = cardsInPlayNow[0];
          handleDeathDiscardMajor(anyCard.card, 'minor', anyCard.suit, anyCard.player);
        } else if (gameState.persistentMajorArcana.length > 0) {
          handleDeathDiscardMajor(gameState.persistentMajorArcana[0].card, 'major');
        } else {
          setGameState(prev => ({ ...prev, pendingAction: undefined }));
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'minor_6_increase') {
        const aiHand = gameState.players[1].hand;
        const minorCards = aiHand.filter(isMinorArcana) as MinorArcanaCard[];
        if (minorCards.length > 0) {
          const bestCard = minorCards.sort((a, b) => b.value - a.value)[0];
          handleMinor6Increase(bestCard);
        } else {
          setGameState(prev => {
            let newState: GameState = { ...prev, pendingAction: undefined };
            return checkExtraPlaysOrDraw(newState);
          });
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'minor_8_increase') {
        const cardsInPlay = getAllCardsInPlay(gameState);
        const myOtherSuitCards = cardsInPlay.filter(c => c.player === 2);
        if (myOtherSuitCards.length > 0) {
          const bestCard = myOtherSuitCards.sort((a, b) => b.card.value - a.card.value)[0];
          handleCardInPlaySelection(bestCard);
        } else {
          setGameState(prev => {
            let newState: GameState = { ...prev, pendingAction: undefined };
            return checkExtraPlaysOrDraw(newState);
          });
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'minor_3_move') {
        const cardsInPlay = getAllCardsInPlay(gameState);
        const myCards = cardsInPlay.filter(c => c.player === 2);
        
        if (gameState.pendingAction.cardToModify) {
          const currentSuit = getEffectiveSuit(gameState.pendingAction.cardToModify);
          const otherSuits = ALL_SUITS.filter(s => s !== currentSuit);
          if (otherSuits.length > 0) {
            handleSuitSelection(otherSuits[0]);
          }
        } else if (myCards.length > 0) {
          handleCardInPlaySelection(myCards[0]);
        } else {
          setGameState(prev => {
            let newState: GameState = { ...prev, pendingAction: undefined };
            return checkExtraPlaysOrDraw(newState);
          });
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'wands_subtract') {
        const wandsPlayer = gameState.pendingAction.wandsSubtractPlayer;
        if (wandsPlayer === 2) {
          const cardsInPlay = getAllCardsInPlay(gameState);
          const opponentCards = cardsInPlay.filter(c => c.player === 1);
          if (opponentCards.length > 0) {
            const bestCard = opponentCards.sort((a, b) => b.card.value - a.card.value)[0];
            handleWandsSubtract(bestCard);
          } else if (cardsInPlay.length > 0) {
            const myLowestCard = cardsInPlay.filter(c => c.player === 2).sort((a, b) => a.card.value - b.card.value)[0];
            if (myLowestCard) {
              handleWandsSubtract(myLowestCard);
            } else {
              handleWandsSubtract(cardsInPlay[0]);
            }
          }
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'five_effect_play') {
        const aiHand = gameState.players[1].hand;
        const playableMinorCards = aiHand.filter(c => 
          isMinorArcana(c) && !isSuitBlocked(gameState, getEffectiveSuit(c as MinorArcanaCard))
        ) as MinorArcanaCard[];
        
        if (playableMinorCards.length > 0) {
          const cardToPlay = playableMinorCards[0];
          setGameState(prev => {
            let newState = playMinorCard(cardToPlay, { ...prev, pendingAction: undefined }, true);
            newState.gameLog = [...newState.gameLog, { 
              player: prev.currentPlayer, 
              action: 'effect', 
              message: `5 effect: Played ${getCardDisplayName(cardToPlay)}`,
              card: cardToPlay,
              timestamp: Date.now() 
            }];
            newState = endTurnWithDraw(newState);
            return newState;
          });
        } else {
          setGameState(prev => {
            let newState: GameState = { ...prev, pendingAction: undefined };
            newState = endTurnWithDraw(newState);
            return newState;
          });
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'fool_discard') {
        setGameState(prev => {
          let newState: GameState = { ...prev, pendingAction: undefined };
          newState = endTurnWithDraw(newState);
          setMessage(`Player ${newState.currentPlayer}'s turn`);
          return newState;
        });
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'strength_play') {
        const aiHand = gameState.players[1].hand;
        const playableMinorCards = aiHand.filter(c => 
          isMinorArcana(c) && !isSuitBlocked(gameState, getEffectiveSuit(c as MinorArcanaCard))
        );
        const playableMajorCards = aiHand.filter(c => 
          isMajorArcana(c) && !areMajorArcanaBlocked(gameState)
        );
        
        if (playableMinorCards.length > 0) {
          handlePlayCard(playableMinorCards[0]);
        } else if (playableMajorCards.length > 0 && Math.random() > 0.5) {
          handlePlayCard(playableMajorCards[0]);
        } else {
          handlePass();
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'star_suit') {
        const aiHand = gameState.players[1].hand;
        const minorCards = aiHand.filter(isMinorArcana) as MinorArcanaCard[];
        if (minorCards.length > 0) {
          const card = minorCards[0];
          const otherSuits = ALL_SUITS.filter(s => s !== card.suit);
          handleStarSuitChange(card.id, otherSuits[0]);
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'world_pick') {
        if (gameState.discard.length > 0) {
          const bestCard = gameState.discard.reduce((best, card) => {
            if (isMinorArcana(card) && (!best || (isMinorArcana(best) && card.value > best.value))) {
              return card;
            }
            if (isMajorArcana(card) && !best) {
              return card;
            }
            return best;
          }, gameState.discard[gameState.discard.length - 1]);
          handleWorldPick(bestCard);
        }
        setIsAIThinking(false);
        return;
      }

      if (gameState.pendingAction?.type === 'wizard_major_cost' && gameState.pendingAction.majorCardToPlay) {
        const majorCard = gameState.pendingAction.majorCardToPlay;
        const payableCards = getCardsForWizardCost(gameState.players[1].hand, majorCard.id);
        
        const sortedCards = [...payableCards].sort((a, b) => getWizardCostValue(a) - getWizardCostValue(b));
        let totalSelected = 0;
        const cardsToDiscard: string[] = [];
        
        for (const card of sortedCards) {
          if (totalSelected >= majorCard.number) break;
          cardsToDiscard.push(card.id);
          totalSelected += getWizardCostValue(card);
        }
        
        if (totalSelected >= majorCard.number) {
          setSelectedForWizardCost(new Set(cardsToDiscard));
          setTimeout(() => {
            handleWizardCostConfirm();
            setIsAIThinking(false);
          }, 300);
        } else {
          setGameState(prev => ({ ...prev, pendingAction: undefined }));
          setIsAIThinking(false);
        }
        return;
      }

      if (gameState.pendingAction?.type === 'draw_choice') {
        if (gameState.faceUpCards.length > 0 && Math.random() > 0.3) {
          const bestCard = gameState.faceUpCards.reduce((best, card) => {
            if (isMinorArcana(card) && (!best || (isMinorArcana(best) && card.value > best.value))) {
              return card;
            }
            return best;
          }, gameState.faceUpCards[0]);
          handleDrawFaceUp(bestCard.id);
        } else {
          handleDrawFromDeck();
        }
        setIsAIThinking(false);
        return;
      }

      const move = getAIMove(gameState);
      
      if (move.action === 'play') {
        handlePlayCard(move.card);
      } else {
        handlePass();
      }
      
      setIsAIThinking(false);
    };

    runAITurn();
  }, [isAITurn, isAIThinking, gameState, handleOpeningCardSelect, handleSkipOpening, handleDaughterChoice, handleSuitSelection, handleCardInPlaySelection, handlePlayCard, handlePass, handleStarSuitChange, handleWorldPick, handleWizardCostConfirm, endTurnWithDraw, handleDrawFromDeck, handleDrawFaceUp, checkExtraPlaysOrDraw, playMinorCard, handleMinor6Increase, handleWandsSubtract, handleDeathDiscardMajor]);

  useEffect(() => {
    if (gameMode !== 'ai' || !gameState.canCancelWithMagician || gameState.currentPlayer !== 1) return;
    
    const aiDecideMagician = async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const shouldUseMagician = gameState.lastPlayedMajor && 
        [4, 11, 12, 13, 15, 20].includes(gameState.lastPlayedMajor.number) && 
        Math.random() > 0.3;
      
      if (shouldUseMagician) {
        handleCancelWithMagician();
      } else {
        setGameState(prev => ({ ...prev, canCancelWithMagician: false }));
      }
    };
    
    aiDecideMagician();
  }, [gameMode, gameState.canCancelWithMagician, gameState.currentPlayer, gameState.lastPlayedMajor, handleCancelWithMagician]);

  useEffect(() => {
    if (gameMode !== 'ai') return;
    if (gameState.pendingAction?.type !== 'wands_subtract') return;
    if (gameState.pendingAction.wandsSubtractPlayer !== 2) return;
    
    const aiHandleWands = async () => {
      setIsAIThinking(true);
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const cardsInPlay = getAllCardsInPlay(gameState);
      const opponentCards = cardsInPlay.filter(c => c.player === 1);
      
      if (opponentCards.length > 0) {
        const bestCard = opponentCards.sort((a, b) => b.card.value - a.card.value)[0];
        handleWandsSubtract(bestCard);
      } else if (cardsInPlay.length > 0) {
        const myLowestCard = cardsInPlay.filter(c => c.player === 2).sort((a, b) => a.card.value - b.card.value)[0];
        if (myLowestCard) {
          handleWandsSubtract(myLowestCard);
        } else {
          handleWandsSubtract(cardsInPlay[0]);
        }
      }
      
      setIsAIThinking(false);
    };
    
    aiHandleWands();
  }, [gameMode, gameState.pendingAction, gameState, handleWandsSubtract]);

  const canPlayCard = (card: TarotCardType) => {
    if (gameState.phase === 'opening') {
      return card.type === 'minor';
    }
    if (gameState.phase === 'playing') {
      if (gameState.pendingAction?.type === 'wizard_major_cost') {
        return false;
      }
      if (gameState.pendingAction?.type === 'strength_play') {
        if (card.type === 'minor' && isSuitBlocked(gameState, getEffectiveSuit(card))) {
          return false;
        }
        if (card.type === 'major' && areMajorArcanaBlocked(gameState)) {
          return false;
        }
        if (card.type === 'major' && gameState.ruleSet === 'wizard' && (card as MajorArcanaCard).number > 0) {
          if (!canPlayMajorFree(gameState, gameState.currentPlayer)) {
            const playerIdx = gameState.currentPlayer - 1;
            const playerHand = gameState.players[playerIdx].hand.filter(c => c.id !== card.id);
            if (!canPayMajorArcanaCost(playerHand, (card as MajorArcanaCard).number, gameState.ruleSet)) {
              return false;
            }
          }
        }
        return true;
      }
      if (gameState.pendingAction?.type === 'fool_discard') {
        return false;
      }
      if (gameState.pendingAction?.type === 'star_suit') {
        return card.type === 'minor';
      }
      if (gameState.pendingAction?.type === 'minor_6_increase') {
        return card.type === 'minor';
      }
      if (gameState.pendingAction) {
        return false;
      }
      if (card.type === 'minor' && isSuitBlocked(gameState, getEffectiveSuit(card))) {
        return false;
      }
      if (card.type === 'major' && areMajorArcanaBlocked(gameState)) {
        return false;
      }
      if (card.type === 'major' && gameState.ruleSet === 'wizard' && (card as MajorArcanaCard).number > 0) {
        if (!canPlayMajorFree(gameState, gameState.currentPlayer)) {
          const playerIdx = gameState.currentPlayer - 1;
          const playerHand = gameState.players[playerIdx].hand.filter(c => c.id !== card.id);
          if (!canPayMajorArcanaCost(playerHand, (card as MajorArcanaCard).number, gameState.ruleSet)) {
            return false;
          }
        }
      }
      return true;
    }
    return false;
  };

  const cardsInPlay = getAllCardsInPlay(gameState);
  const showCardInPlaySelection = gameState.pendingAction && 
    ['hierophant_halve', 'death_discard', 'death_discard_major', 'tower_double', 'temperance_take', 'emperor_take', 'devil_double', 'minor_3_move', 'minor_8_increase'].includes(gameState.pendingAction.type) &&
    (gameMode !== 'ai' || gameState.currentPlayer === 1);

  if (gameMode === 'select') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div className="text-center mb-8">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-3">
              ✧ Tarot Duel ✧
            </h1>
            <p className="text-muted-foreground text-lg">
              First to lead by exactly 21 in any suit wins
            </p>
          </div>
          
          <div className="space-y-4">
            <Button 
              size="lg" 
              className="w-full h-20 text-xl gap-4"
              onClick={() => selectGameMode('human')}
            >
              <Users size={32} weight="duotone" />
              2 Player Mode
            </Button>
            
            <Button 
              size="lg" 
              variant="secondary"
              className="w-full h-20 text-xl gap-4"
              onClick={() => selectGameMode('ai')}
            >
              <Robot size={32} weight="duotone" />
              Play vs AI
            </Button>
          </div>
          
          <p className="text-center text-muted-foreground text-sm mt-8">
            Play cards to build piles. Court cards and Major Arcana have special effects.
          </p>
        </motion.div>
      </div>
    );
  }

  if (gameMode === 'selectRuleSet') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full"
        >
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              Choose Your Rules
            </h1>
            <p className="text-muted-foreground">
              {pendingGameMode === 'ai' ? 'Playing vs AI' : '2 Player Mode'}
            </p>
          </div>
          
          <div className="space-y-4">
            <Button 
              size="lg" 
              variant="secondary"
              className="w-full h-auto py-6 flex-col gap-2 items-start text-left"
              onClick={() => startGame('apprentice')}
            >
              <div className="flex items-center gap-3 w-full">
                <GraduationCap size={32} weight="duotone" className="text-primary flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xl font-display">Apprentice</div>
                  <div className="text-sm text-muted-foreground font-normal mt-1 whitespace-normal break-words">
                    Standard rules. Play Major Arcana freely from your hand.
                  </div>
                </div>
              </div>
            </Button>
            
            <Button 
              size="lg" 
              className="w-full h-auto py-6 flex-col gap-2 items-start text-left"
              onClick={() => startGame('wizard')}
            >
              <div className="flex items-center gap-3 w-full">
                <Sparkle size={32} weight="duotone" className="text-accent flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xl font-display">Wizard</div>
                  <div className="text-sm text-muted-foreground font-normal mt-1 whitespace-normal break-words">
                    To play a Major Arcana, you must discard cards that add up to its number. Each suit gives a bonus to whoever is currently winning it:
                  </div>
                  <div className="text-xs text-muted-foreground/80 font-normal mt-2 grid grid-cols-2 gap-1">
                    <span>☕ Cups: +1 Draw</span>
                    <span>⚔️ Swords: +1 Play</span>
                    <span>🪄 Wands: -1 Card Value/turn</span>
                    <span>⭐ Pentacles: Free Major</span>
                  </div>
                </div>
              </div>
            </Button>
          </div>
          
          <div className="flex justify-center mt-6">
            <Button variant="ghost" onClick={() => setGameMode('select')}>
              ← Back
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 text-center">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            ✧ Tarot Duel ✧
          </h1>
          <p className="text-muted-foreground">
            First to lead by exactly {gameState.targetToWin} in any suit wins
          </p>
        </header>
        
        <div className="mb-4 flex flex-wrap items-center justify-center gap-4">
          {gameState.ruleSet === 'wizard' && (
            <div className="rounded-full px-3 py-1 bg-primary/20 text-primary text-sm flex items-center gap-1">
              <Sparkle size={14} weight="fill" />
              Wizard Mode
            </div>
          )}
          
          {gameState.ruleSet === 'wizard' && gameState.phase === 'playing' && (
            (() => {
              const bonuses = getWizardSuitBonuses(gameState, gameState.currentPlayer);
              const activeBonuses: string[] = [];
              if (bonuses.cups) activeBonuses.push('☕ Cups: +1 Draw');
              if (bonuses.swords) activeBonuses.push('⚔️ Swords: +1 Play');
              if (bonuses.wands) activeBonuses.push('🪄 Wands: -1 Card');
              if (bonuses.pentacles) activeBonuses.push('⭐ Pentacles: Free Major');
              
              if (activeBonuses.length > 0) {
                return (
                  <div className="rounded-lg px-3 py-1.5 bg-accent/20 text-accent-foreground text-xs flex flex-wrap items-center gap-2">
                    <span className="font-display">P{gameState.currentPlayer} Suit Bonuses:</span>
                    {activeBonuses.map((bonus, idx) => (
                      <span key={idx} className="bg-accent/30 rounded px-1.5 py-0.5">{bonus}</span>
                    ))}
                  </div>
                );
              }
              return null;
            })()
          )}
          
          {gameMode === 'ai' && isAIThinking && (
            <div className="rounded-full px-3 py-1 bg-primary/20 text-primary text-sm flex items-center gap-2">
              <Robot size={16} className="animate-pulse" />
              AI is thinking...
            </div>
          )}
          
          {gameState.hermitTurnsRemaining > 0 && (
            <div className="rounded-full px-3 py-1 bg-destructive/20 text-destructive text-sm">
              Major Arcana blocked ({gameState.hermitTurnsRemaining})
            </div>
          )}
          
          <div className={cn(
            'rounded-full px-4 py-2 font-display text-lg',
            'bg-accent text-accent-foreground'
          )}>
            {message}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowGameLog(!showGameLog)}>
              <ListBullets className="mr-1" />
              Log
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleNewGame()}>
              <ArrowClockwise className="mr-1" />
              New Game
            </Button>
            <Button variant="ghost" size="sm" onClick={handleBackToMenu}>
              Menu
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 mb-6">
          <div className="flex flex-wrap items-center justify-center gap-4 p-4 rounded-xl border border-border bg-secondary/30">
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CardsThree size={18} weight="duotone" />
                <span className="font-display">Available Cards</span>
              </div>
              <div className="flex gap-3 flex-wrap justify-center">
                {gameState.faceUpCards.map(card => (
                  <div key={card.id} className="relative">
                    <TarotCard
                      card={card}
                      onClick={gameState.pendingAction?.type === 'draw_choice' && (gameMode !== 'ai' || gameState.currentPlayer === 1) ? () => handleDrawFaceUp(card.id) : undefined}
                      disabled={gameState.pendingAction?.type !== 'draw_choice' || (gameMode === 'ai' && gameState.currentPlayer === 2)}
                      showEffect
                      ruleSet={gameState.ruleSet}
                    />
                  </div>
                ))}
                {gameState.faceUpCards.length === 0 && (
                  <div className="h-48 w-32 rounded-lg border border-dashed border-border/50 flex items-center justify-center text-sm text-muted-foreground">
                    Empty
                  </div>
                )}
              </div>
            </div>
            
            <div className="w-px h-36 bg-border hidden md:block" />
            
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CardBack small />
                <span>Deck: {gameState.deck.length}</span>
              </div>
              {gameState.pendingAction?.type === 'draw_choice' && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={handleDrawFromDeck}
                  className="text-xs"
                >
                  Draw Blind
                </Button>
              )}
            </div>
            
            <div className="w-px h-36 bg-border hidden md:block" />
            
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Stack size={18} weight="duotone" />
                <span className="font-display">Discard Pile ({gameState.discard.length})</span>
              </div>
              <button 
                type="button"
                className={cn(
                  "flex gap-1 bg-transparent border-none p-0",
                  gameState.discard.length > 0 && "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                onClick={() => gameState.discard.length > 0 && setShowDiscardPile(true)}
                disabled={gameState.discard.length === 0}
              >
                {gameState.discard.length === 0 ? (
                  <div className="h-48 w-32 rounded-lg border border-dashed border-border/50 flex items-center justify-center text-sm text-muted-foreground">
                    Empty
                  </div>
                ) : (
                  <div className="relative">
                    <TarotCard 
                      card={gameState.discard[gameState.discard.length - 1]} 
                      disabled 
                      enableHoverPreview={true} 
                      inPile 
                      showEffect
                      ruleSet={gameState.ruleSet}
                    />
                    {gameState.discard.length > 1 && (
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">
                        +{gameState.discard.length - 1} more
                      </div>
                    )}
                  </div>
                )}
              </button>
              {gameState.discard.length > 0 && (
                <span className="text-xs text-muted-foreground">Click to view all</span>
              )}
            </div>
          </div>

          {gameMode === 'ai' && gameState.showOpponentAction && (gameState.lastOpponentPlay || gameState.lastOpponentDraw) && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-4 rounded-xl border-2 border-primary/50 bg-primary/10 relative"
            >
              <button
                onClick={() => setGameState(prev => ({ ...prev, showOpponentAction: false }))}
                className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
              <div className="flex items-center gap-2 text-sm font-display text-primary mb-3">
                <Robot size={18} />
                <span>AI's Last Turn</span>
              </div>
              <div className="flex gap-4">
                {gameState.lastOpponentPlay && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted-foreground">Played</span>
                    <TarotCard card={gameState.lastOpponentPlay} small disabled ruleSet={gameState.ruleSet} />
                  </div>
                )}
                {gameState.lastOpponentDraw && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted-foreground">Drew</span>
                    {gameState.lastOpponentDrawWasBlind ? (
                      <div className="flex flex-col items-center">
                        <CardBack small />
                        <span className="text-[10px] text-muted-foreground mt-1">(blind)</span>
                      </div>
                    ) : (
                      <TarotCard card={gameState.lastOpponentDraw} small disabled ruleSet={gameState.ruleSet} />
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {SUITS.map(suit => (
            <div 
              key={suit}
              className={cn(
                showCardInPlaySelection && 'cursor-pointer',
                gameState.pendingAction?.type === 'emperor_swap' && 'cursor-pointer hover:ring-2 ring-accent rounded-xl',
                gameState.pendingAction?.type === 'high_priestess_suit' && 'cursor-pointer hover:ring-2 ring-accent rounded-xl',
                gameState.pendingAction?.type === 'judgment_suit' && 'cursor-pointer hover:ring-2 ring-accent rounded-xl',
                gameState.pendingAction?.type === 'temperance_swap' && 'cursor-pointer hover:ring-2 ring-accent rounded-xl',
                (gameState.pendingAction?.type === 'minor_3_move' && gameState.pendingAction.cardToModify) && 'cursor-pointer hover:ring-2 ring-accent rounded-xl',
              )}
              onClick={() => {
                if (['emperor_swap', 'high_priestess_suit', 'judgment_suit', 'temperance_swap'].includes(gameState.pendingAction?.type || '')) {
                  handleSuitSelection(suit);
                }
                if (gameState.pendingAction?.type === 'minor_3_move' && gameState.pendingAction.cardToModify) {
                  handleSuitSelection(suit);
                }
              }}
            >
              <SuitPile
                suit={suit}
                player1Cards={gameState.piles[suit].player1}
                player2Cards={gameState.piles[suit].player2}
                currentPlayer={gameState.currentPlayer}
                gameState={gameState}
                targetToWin={gameState.targetToWin}
                ruleSet={gameState.ruleSet}
              />
            </div>
          ))}
        </div>

        {gameState.ruleSet === 'wizard' && gameState.persistentMajorArcana.length > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-primary/50 bg-primary/5">
            <h3 className="font-display text-lg mb-3 text-center flex items-center justify-center gap-2">
              <Star className="text-primary" weight="fill" />
              Persistent Effects
            </h3>
            <div className="flex flex-wrap gap-4 justify-center">
              {gameState.persistentMajorArcana.map(({ card, player }) => (
                <div key={card.id} className="flex flex-col items-center gap-1">
                  <TarotCard 
                    card={card} 
                    small 
                    disabled={gameState.pendingAction?.type !== 'death_discard_major'}
                    onClick={gameState.pendingAction?.type === 'death_discard_major' ? () => handleDeathDiscardMajor(card, 'major') : undefined}
                    showEffect
                    ruleSet={gameState.ruleSet}
                    isPersistent
                  />
                  <span className="text-xs text-muted-foreground">P{player}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showCardInPlaySelection && (
          <div className="mb-6 p-4 rounded-xl border border-accent bg-accent/10">
            <h3 className="font-display text-lg mb-3 text-center">
              {gameState.pendingAction?.type === 'death_discard_major' 
                ? 'Death: Select a card in play to discard (including Major Arcana):'
                : 'Select a card in play:'}
            </h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {gameState.pendingAction?.type === 'death_discard_major' && gameState.persistentMajorArcana.map(({ card, player }) => (
                <div key={card.id} className="relative">
                  <TarotCard
                    card={card}
                    small
                    onClick={() => handleDeathDiscardMajor(card, 'major')}
                    ruleSet={gameState.ruleSet}
                  />
                  <div className="text-[10px] text-center text-muted-foreground mt-1">
                    P{player} (Major)
                  </div>
                </div>
              ))}
              {cardsInPlay.map(({ card, suit, player }) => {
                const isOpponent = player !== gameState.currentPlayer;
                const isProtected = isPileProtected(gameState, suit, player) && isOpponent;
                const isTemperanceValid = gameState.pendingAction?.type !== 'temperance_take' || 
                  (isOpponent && getSuitsWhereOpponentLeads(gameState, gameState.currentPlayer).includes(suit));
                const isMinor3SelectingCard = gameState.pendingAction?.type === 'minor_3_move' && !gameState.pendingAction.cardToModify;
                const isMinor3OpponentCard = isMinor3SelectingCard && isOpponent;
                const isDeathMajor = gameState.pendingAction?.type === 'death_discard_major';
                const isDeathProtected = isDeathMajor && isProtected;
                
                return (
                  <div 
                    key={card.id}
                    className={cn(
                      'relative',
                      isProtected && !isDeathMajor && 'opacity-50',
                      isDeathProtected && 'opacity-50',
                      !isTemperanceValid && 'opacity-50',
                      isMinor3OpponentCard && 'opacity-40 grayscale'
                    )}
                  >
                    <TarotCard
                      card={card}
                      small
                      onClick={() => {
                        if (isDeathMajor) {
                          handleDeathDiscardMajor(card, 'minor', suit, player);
                        } else {
                          handleCardInPlaySelection({ card, suit, player });
                        }
                      }}
                      disabled={(!isDeathMajor && (isProtected || !isTemperanceValid || isMinor3OpponentCard)) || isDeathProtected}
                      ruleSet={gameState.ruleSet}
                    />
                    <div className="text-[10px] text-center text-muted-foreground mt-1">
                      P{player}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center mt-3">
              <Button variant="outline" size="sm" onClick={() => setGameState(prev => ({ ...prev, pendingAction: undefined }))}>
                <X className="mr-1" /> Cancel
              </Button>
            </div>
          </div>
        )}

        {gameState.pendingAction?.type === 'wands_subtract' && (() => {
          const wandsPlayer = gameState.pendingAction?.wandsSubtractPlayer;
          const showUI = gameMode !== 'ai' || wandsPlayer === 1;
          if (!showUI) return null;
          
          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl border-2 border-accent bg-gradient-to-br from-secondary to-accent/10"
            >
              <h3 className="font-display text-lg mb-3 text-center text-foreground flex items-center justify-center gap-2">
                🪄 Wands Bonus: Player {wandsPlayer} - Pick a card to reduce by 1
              </h3>
              <p className="text-sm text-muted-foreground text-center mb-3">
                The reduced card's value cannot go below 0
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {cardsInPlay.map(({ card, suit, player }) => (
                  <div 
                    key={card.id}
                    className="relative"
                  >
                    <TarotCard
                      card={card}
                      small
                      onClick={() => handleWandsSubtract({ card, suit, player })}
                      ruleSet={gameState.ruleSet}
                    />
                    <div className="text-[10px] text-center text-muted-foreground mt-1">
                      P{player}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })()}

        {gameState.pendingAction?.type === 'star_suit' && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
          <div className="mb-6 p-4 rounded-xl border border-accent bg-accent/10">
            <h3 className="font-display text-lg mb-3 text-center">Choose a card and new suit:</h3>
            <div className="flex flex-wrap gap-4 justify-center">
              {currentPlayer.hand.filter(isMinorArcana).map(card => (
                <div key={card.id} className="flex flex-col items-center gap-2">
                  <TarotCard card={card} small disabled ruleSet={gameState.ruleSet} />
                  <div className="flex gap-1">
                    {ALL_SUITS.filter(s => s !== card.suit).map(suit => (
                      <Button 
                        key={suit} 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleStarSuitChange(card.id, suit)}
                        className="text-xs px-2"
                      >
                        {suit.charAt(0)}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {gameState.pendingAction?.type === 'wizard_major_cost' && gameState.pendingAction.majorCardToPlay && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl border-2 border-primary bg-gradient-to-br from-secondary to-primary/10"
          >
            <h3 className="font-display text-lg mb-2 text-center text-foreground flex items-center justify-center gap-2">
              <Sparkle className="text-primary" />
              Wizard Cost: Discard cards totaling {gameState.pendingAction.majorCardToPlay.number}+
            </h3>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Playing: {gameState.pendingAction.majorCardToPlay.name} (#{gameState.pendingAction.majorCardToPlay.number})
              <br />
              <span className="text-xs">Use numeric minor cards (Ace = 11) or major arcana (value = their number)</span>
            </p>
            <div className="flex flex-wrap gap-3 justify-center mb-4">
              {getCardsForWizardCost(currentPlayer.hand, gameState.pendingAction?.majorCardToPlay?.id).map(card => {
                const isSelected = selectedForWizardCost.has(card.id);
                return (
                  <div key={card.id} className="relative">
                    <TarotCard
                      card={card}
                      onClick={() => {
                        setSelectedForWizardCost(prev => {
                          const newSet = new Set(prev);
                          if (newSet.has(card.id)) {
                            newSet.delete(card.id);
                          } else {
                            newSet.add(card.id);
                          }
                          return newSet;
                        });
                      }}
                      selected={isSelected}
                      showEffect
                      ruleSet={gameState.ruleSet}
                    />
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                        ✓
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {(() => {
              const selectedCards = currentPlayer.hand.filter(c => 
                selectedForWizardCost.has(c.id)
              );
              const totalValue = selectedCards.reduce((sum, c) => sum + getWizardCostValue(c), 0);
              const requiredValue = gameState.pendingAction?.majorCardToPlay?.number || 0;
              const isEnough = totalValue >= requiredValue;
              const hasAce = selectedCards.some(c => isMinorArcana(c) && c.rank === 'Ace');
              const hasMajor = selectedCards.some(c => isMajorArcana(c));
              
              return (
                <div className="flex flex-col items-center gap-3">
                  <div className={cn(
                    "text-lg font-display px-4 py-2 rounded-full",
                    isEnough ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                  )}>
                    Selected: {totalValue} / {requiredValue} required 
                    {(hasAce || hasMajor) && (
                      <span className="text-sm ml-1">
                        ({hasAce ? 'Ace = 11' : ''}{hasAce && hasMajor ? ', ' : ''}{hasMajor ? 'Major = their #' : ''})
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleWizardCostConfirm}
                      disabled={!isEnough}
                    >
                      <Check className="mr-1" />
                      Confirm & Play
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSelectedForWizardCost(new Set());
                        setGameState(prev => ({ ...prev, pendingAction: undefined }));
                        setMessage(`Player ${gameState.currentPlayer}'s turn`);
                      }}
                    >
                      <X className="mr-1" />
                      Cancel
                    </Button>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}

        {gameState.pendingAction?.type === 'world_pick' && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl border-2 border-accent bg-gradient-to-br from-secondary to-accent/10"
          >
            <h3 className="font-display text-lg mb-3 text-center text-foreground">
              The World: Choose a card from the discard pile
            </h3>
            <div className="max-h-[40vh] overflow-y-auto">
              <div className="flex flex-wrap gap-3 justify-center">
                {gameState.discard.map(card => (
                  <TarotCard 
                    key={card.id} 
                    card={card} 
                    onClick={() => handleWorldPick(card)}
                    showEffect
                    ruleSet={gameState.ruleSet}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {gameState.pendingAction?.type === 'draw_choice' && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl border-2 border-accent bg-gradient-to-br from-secondary to-accent/10"
          >
            <h3 className="font-display text-lg mb-2 text-center text-foreground">
              Your Turn to Draw
            </h3>
            <p className="text-sm text-muted-foreground text-center mb-2">
              Click a face-up card above or use "Draw Blind" to draw from the deck
            </p>
          </motion.div>
        )}

        {gameState.pendingAction?.type === 'minor_6_increase' && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl border-2 border-accent bg-gradient-to-br from-secondary to-accent/10"
          >
            <h3 className="font-display text-lg mb-3 text-center text-foreground">
              6 Effect: Choose a card in hand to increase its value
            </h3>
            <div className="flex flex-wrap gap-3 justify-center">
              {currentPlayer.hand.filter(isMinorArcana).map(card => (
                <TarotCard 
                  key={card.id} 
                  card={card} 
                  onClick={() => handleMinor6Increase(card)}
                  showEffect
                  ruleSet={gameState.ruleSet}
                />
              ))}
            </div>
            <div className="flex justify-center mt-3">
              <Button variant="outline" size="sm" onClick={() => setGameState(prev => {
                let newState: GameState = { ...prev, pendingAction: undefined };
                return checkExtraPlaysOrDraw(newState);
              })}>
                <X className="mr-1" /> Skip
              </Button>
            </div>
          </motion.div>
        )}

        {gameState.pendingAction?.type === 'five_effect_play' && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl border-2 border-accent bg-gradient-to-br from-secondary to-accent/10"
          >
            <h3 className="font-display text-lg mb-3 text-center text-foreground">
              5 Effect: Play a minor arcana card
            </h3>
            <p className="text-sm text-muted-foreground text-center mb-3">
              A 5 was discarded - you may play one minor arcana card now
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              {currentPlayer.hand.filter(c => isMinorArcana(c) && !isSuitBlocked(gameState, getEffectiveSuit(c))).map(card => (
                <TarotCard 
                  key={card.id} 
                  card={card} 
                  onClick={() => {
                    setGameState(prev => {
                      let newState = playMinorCard(card as MinorArcanaCard, { ...prev, pendingAction: undefined }, true);
                      newState.gameLog = [...newState.gameLog, { 
                        player: prev.currentPlayer, 
                        action: 'effect', 
                        message: `5 effect: Played ${getCardDisplayName(card)}`,
                        card,
                        timestamp: Date.now() 
                      }];
                      newState = endTurnWithDraw(newState);
                      return newState;
                    });
                  }}
                  showEffect
                  ruleSet={gameState.ruleSet}
                />
              ))}
            </div>
            <div className="flex justify-center mt-3">
              <Button variant="outline" size="sm" onClick={() => setGameState(prev => {
                let newState: GameState = { ...prev, pendingAction: undefined };
                newState = endTurnWithDraw(newState);
                return newState;
              })}>
                <X className="mr-1" /> Skip
              </Button>
            </div>
          </motion.div>
        )}
        
        <AnimatePresence mode="wait">
          {gameState.phase !== 'gameOver' && !isAITurn && (
            <motion.div
              key={gameState.currentPlayer}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-xl border border-border bg-secondary/50 p-4"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl text-foreground">
                  Player {gameState.currentPlayer}'s Hand
                </h2>
                <div className="flex gap-2">
                  {gameState.pendingAction?.type === 'fool_discard' && (
                    <Button variant="default" onClick={handleFoolDiscard} disabled={selectedForDiscard.size === 0}>
                      <Check className="mr-1" />
                      Discard {selectedForDiscard.size} & Draw
                    </Button>
                  )}
                  {gameState.pendingAction?.type === 'strength_play' && (
                    <div className="flex items-center gap-2 text-sm bg-accent/20 rounded-full px-3 py-1">
                      <Lightning className="text-accent" />
                      Play {gameState.pendingAction.strengthPlaysRemaining} more
                    </div>
                  )}
                  {gameState.phase === 'playing' && !gameState.pendingAction && (
                    <Button variant="secondary" onClick={handlePass}>
                      <HandPalm className="mr-1" />
                      Pass & Draw
                    </Button>
                  )}
                  {gameState.phase === 'opening' && !hasMinorCard(currentPlayer.hand) && (
                    <Button variant="secondary" onClick={handleSkipOpening}>
                      No suit cards - Skip
                    </Button>
                  )}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3 justify-center">
                {currentPlayer.hand.map(card => {
                  const isSelectedForDiscard = selectedForDiscard.has(card.id);
                  const isFoolMode = gameState.pendingAction?.type === 'fool_discard';
                  
                  return (
                    <div key={card.id} className="relative">
                      <TarotCard
                        card={card}
                        onClick={() => {
                          if (isFoolMode) {
                            setSelectedForDiscard(prev => {
                              const newSet = new Set(prev);
                              if (newSet.has(card.id)) {
                                newSet.delete(card.id);
                              } else {
                                newSet.add(card.id);
                              }
                              return newSet;
                            });
                          } else if (canPlayCard(card)) {
                            if (gameState.phase === 'opening') {
                              handleOpeningCardSelect(card);
                            } else {
                              handlePlayCard(card);
                            }
                          }
                        }}
                        disabled={!canPlayCard(card) && !isFoolMode}
                        selected={selectedCard?.id === card.id || isSelectedForDiscard}
                        showEffect
                        ruleSet={gameState.ruleSet}
                      />
                      {isSelectedForDiscard && (
                        <div className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">
                          ✓
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {gameState.phase === 'opening' && (
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  Click a suit card to play for the opening. Higher card goes first.
                </p>
              )}
            </motion.div>
          )}
          
          {gameState.phase === 'gameOver' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-xl border-2 border-accent bg-gradient-to-br from-secondary to-accent/20 p-8 text-center"
            >
              <h2 className="font-display text-3xl text-accent mb-4">
                🎴 Game Over! 🎴
              </h2>
              <p className="text-xl text-foreground mb-6">
                {gameState.winningMessage}
              </p>
              <Button size="lg" onClick={() => handleNewGame()}>
                <Play className="mr-2" />
                Play Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
          <div className="rounded-lg border border-border/50 p-3">
            <h3 className="font-display text-foreground mb-1">Player 1 (You)</h3>
            <p>Cards in hand: {gameState.players[0].hand.length}</p>
          </div>
          <div className="rounded-lg border border-border/50 p-3">
            <h3 className="font-display text-foreground mb-1 flex items-center gap-2">
              {gameMode === 'ai' ? (
                <>
                  <Robot size={16} />
                  AI Opponent
                </>
              ) : 'Player 2'}
            </h3>
            <p>Cards in hand: {gameState.players[1].hand.length}</p>
          </div>
        </div>

        {(gameState.pendingAction?.type === 'daughter_choice' || gameState.pendingAction?.type === 'opening_daughter_choice') && (gameMode !== 'ai' || gameState.currentPlayer === 1) && (
          <Dialog open={true} onOpenChange={() => {}}>
            <DialogContent className="[&>button]:hidden" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
              <DialogHeader>
                <DialogTitle>Daughter's Choice</DialogTitle>
                <DialogDescription>
                  Choose the value for the Daughter card
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-center gap-4 mt-4">
                <Button size="lg" onClick={() => handleDaughterChoice(1)}>
                  Value: 1
                </Button>
                <Button size="lg" onClick={() => handleDaughterChoice(10)}>
                  Value: 10
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        <Dialog open={showOpponentHand} onOpenChange={(open) => {
          if (!open && gameState.pendingAction?.type !== 'lovers_take') {
            setShowOpponentHand(false);
          }
        }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye /> Opponent's Hand (The Lovers)
                {gameState.pendingAction?.type === 'lovers_take' && (
                  <span className="text-sm font-normal text-muted-foreground ml-2">- Click a card to take it</span>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-wrap gap-3 justify-center py-4">
              {otherPlayer.hand.map(card => (
                <TarotCard 
                  key={card.id} 
                  card={card} 
                  disabled={gameState.pendingAction?.type !== 'lovers_take'}
                  onClick={gameState.pendingAction?.type === 'lovers_take' ? () => handleLoversTake(card) : undefined}
                  showEffect
                  ruleSet={gameState.ruleSet}
                />
              ))}
            </div>
            <div className="flex justify-center">
              <Button onClick={() => setShowOpponentHand(false)}>Close</Button>
            </div>
          </DialogContent>
        </Dialog>

        {gameState.canCancelWithMagician && gameState.lastPlayedMajor && (gameMode !== 'ai' || gameState.currentPlayer === 2) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground rounded-xl p-4 shadow-xl"
          >
            <p className="text-center mb-2">
              Player {gameState.currentPlayer === 1 ? 2 : 1}: Cancel {gameState.lastPlayedMajor.name} with The Magician?
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="secondary" size="sm" onClick={handleCancelWithMagician}>
                Use Magician
              </Button>
              <Button variant="outline" size="sm" onClick={() => setGameState(prev => ({ ...prev, canCancelWithMagician: false }))}>
                Skip
              </Button>
            </div>
          </motion.div>
        )}

        <Dialog open={showGameLog} onOpenChange={setShowGameLog}>
          <DialogContent className="max-w-lg max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ListBullets size={20} /> Game Log
              </DialogTitle>
              <DialogDescription>
                History of all plays and draws this game
              </DialogDescription>
            </DialogHeader>
            <div className="max-h-[50vh] overflow-y-auto space-y-2 py-4">
              {gameState.gameLog.length === 0 ? (
                <p className="text-muted-foreground text-center text-sm">No actions yet</p>
              ) : (
                [...gameState.gameLog].reverse().map((entry, idx) => {
                  const isAIBlindDraw = gameMode === 'ai' && entry.player === 2 && entry.action === 'draw' && entry.message.includes('blind');
                  return (
                    <div 
                      key={gameState.gameLog.length - 1 - idx} 
                      className={cn(
                        'flex items-center gap-3 p-2 rounded-lg text-sm',
                        entry.player === 1 ? 'bg-secondary/50' : 'bg-primary/10'
                      )}
                    >
                      <div className={cn(
                        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold',
                        entry.player === 1 ? 'bg-secondary text-secondary-foreground' : 'bg-primary/20 text-primary'
                      )}>
                        {entry.player === 1 ? 'P1' : (gameMode === 'ai' ? 'AI' : 'P2')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground truncate">{entry.message}</p>
                      </div>
                      {isAIBlindDraw ? (
                        <div className="flex-shrink-0">
                          <CardBack small />
                        </div>
                      ) : entry.card && (
                        <div className="flex-shrink-0">
                          <TarotCard card={entry.card} small disabled ruleSet={gameState.ruleSet} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            <div className="flex justify-center">
              <Button onClick={() => setShowGameLog(false)}>Close</Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showDiscardPile} onOpenChange={setShowDiscardPile}>
          <DialogContent className="max-w-3xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Stack size={20} /> Discard Pile ({gameState.discard.length} cards)
              </DialogTitle>
              <DialogDescription>
                All discarded cards (newest first)
              </DialogDescription>
            </DialogHeader>
            <div className="max-h-[55vh] overflow-y-auto py-4">
              <div className="flex flex-wrap gap-3 justify-center">
                {[...gameState.discard].reverse().map((card) => (
                  <TarotCard key={card.id} card={card} disabled showEffect ruleSet={gameState.ruleSet} />
                ))}
              </div>
              {gameState.discard.length === 0 && (
                <p className="text-muted-foreground text-center text-sm">Discard pile is empty</p>
              )}
            </div>
            <div className="flex justify-center">
              <Button onClick={() => setShowDiscardPile(false)}>Close</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
