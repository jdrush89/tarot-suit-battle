import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { TarotCard, CardBack } from '@/components/TarotCard';
import { SuitPile } from '@/components/SuitPile';
import {
  GameState,
  TarotCard as TarotCardType,
  MinorArcanaCard,
  Suit,
  createInitialState,
  drawCard,
  checkWinCondition,
  hasMinorCard,
  getMinorCards,
  isMinorArcana,
  getCardDisplayName,
} from '@/lib/tarot';
import { cn } from '@/lib/utils';
import { ArrowClockwise, Play, HandPalm } from '@phosphor-icons/react';

const SUITS: Suit[] = ['Cups', 'Wands', 'Pentacles', 'Swords'];

export function TarotGame() {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const [selectedCard, setSelectedCard] = useState<TarotCardType | null>(null);
  const [message, setMessage] = useState<string>('Select a suit card for the opening round');

  const currentPlayerIndex = gameState.currentPlayer - 1;
  const currentPlayer = gameState.players[currentPlayerIndex];
  const otherPlayer = gameState.players[1 - currentPlayerIndex];

  const handleOpeningCardSelect = useCallback((card: TarotCardType) => {
    if (card.type !== 'minor') return;
    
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
          setMessage(`${firstPlayer === 1 ? 'Player 1' : 'Player 2'} goes first! (Higher card: ${getCardDisplayName(firstPlayer === 1 ? p1Card : p2Card)})`);
        } else if (!p1Card) {
          firstPlayer = 1;
          setMessage('Player 1 goes first (no suit card)');
        } else if (!p2Card) {
          firstPlayer = 2;
          setMessage('Player 2 goes first (no suit card)');
        }
        
        if (p1Card && p1Card.type === 'minor') {
          newState.piles = { ...newState.piles };
          newState.piles[p1Card.suit] = {
            ...newState.piles[p1Card.suit],
            player1: [...newState.piles[p1Card.suit].player1, p1Card],
          };
        }
        if (p2Card && p2Card.type === 'minor') {
          newState.piles = { ...newState.piles };
          newState.piles[p2Card.suit] = {
            ...newState.piles[p2Card.suit],
            player2: [...newState.piles[p2Card.suit].player2, p2Card],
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
          newState.piles[p1Card.suit] = {
            ...newState.piles[p1Card.suit],
            player1: [...newState.piles[p1Card.suit].player1, p1Card],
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

  const handlePlayCard = useCallback((card: TarotCardType) => {
    if (card.type !== 'minor') {
      setMessage('Major Arcana effects not yet implemented - play a suit card');
      return;
    }
    
    setGameState(prev => {
      const newState = { ...prev };
      const playerIdx = prev.currentPlayer - 1;
      const playerKey = prev.currentPlayer === 1 ? 'player1' : 'player2';
      
      newState.players = [...prev.players] as [typeof prev.players[0], typeof prev.players[1]];
      newState.players[playerIdx] = {
        ...prev.players[playerIdx],
        hand: prev.players[playerIdx].hand.filter(c => c.id !== card.id),
      };
      
      newState.piles = { ...prev.piles };
      newState.piles[card.suit] = {
        ...prev.piles[card.suit],
        [playerKey]: [...prev.piles[card.suit][playerKey], card],
      };
      
      const winResult = checkWinCondition(newState);
      if (winResult) {
        newState.phase = 'gameOver';
        newState.winner = winResult.winner;
        newState.winningMessage = `Player ${winResult.winner} wins with exactly 21 more in ${winResult.suit}!`;
        setMessage(newState.winningMessage);
        return newState;
      }
      
      const drawResult = drawCard(newState);
      if (drawResult.card) {
        newState.deck = drawResult.newState.deck;
        newState.discard = drawResult.newState.discard;
        newState.players[playerIdx] = {
          ...newState.players[playerIdx],
          hand: [...newState.players[playerIdx].hand, drawResult.card],
        };
      }
      
      newState.currentPlayer = prev.currentPlayer === 1 ? 2 : 1;
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      
      return newState;
    });
    
    setSelectedCard(null);
  }, []);

  const handlePass = useCallback(() => {
    setGameState(prev => {
      const newState = { ...prev };
      const playerIdx = prev.currentPlayer - 1;
      
      const drawResult = drawCard(newState);
      if (drawResult.card) {
        newState.deck = drawResult.newState.deck;
        newState.discard = drawResult.newState.discard;
        newState.players = [...prev.players] as [typeof prev.players[0], typeof prev.players[1]];
        newState.players[playerIdx] = {
          ...prev.players[playerIdx],
          hand: [...prev.players[playerIdx].hand, drawResult.card],
        };
      }
      
      newState.currentPlayer = prev.currentPlayer === 1 ? 2 : 1;
      setMessage(`Player ${newState.currentPlayer}'s turn`);
      
      return newState;
    });
    
    setSelectedCard(null);
  }, []);

  const handleNewGame = useCallback(() => {
    setGameState(createInitialState());
    setSelectedCard(null);
    setMessage('Select a suit card for the opening round');
  }, []);

  const canPlayCard = (card: TarotCardType) => {
    if (gameState.phase === 'opening') {
      return card.type === 'minor';
    }
    if (gameState.phase === 'playing') {
      return card.type === 'minor';
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 text-center">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            ✧ Tarot Duel ✧
          </h1>
          <p className="text-muted-foreground">First to lead by exactly 21 in any suit wins</p>
        </header>
        
        <div className="mb-4 flex items-center justify-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CardBack small />
            <span>{gameState.deck.length}</span>
          </div>
          <div className={cn(
            'rounded-full px-4 py-2 font-display text-lg',
            'bg-accent text-accent-foreground'
          )}>
            {message}
          </div>
          <Button variant="outline" size="sm" onClick={handleNewGame}>
            <ArrowClockwise className="mr-1" />
            New Game
          </Button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {SUITS.map(suit => (
            <SuitPile
              key={suit}
              suit={suit}
              player1Cards={gameState.piles[suit].player1}
              player2Cards={gameState.piles[suit].player2}
              currentPlayer={gameState.currentPlayer}
            />
          ))}
        </div>
        
        <AnimatePresence mode="wait">
          {gameState.phase !== 'gameOver' && (
            <motion.div
              key={gameState.currentPlayer}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-xl border border-border bg-secondary/50 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-xl text-foreground">
                  Player {gameState.currentPlayer}'s Hand
                </h2>
                {gameState.phase === 'playing' && (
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
              
              <div className="flex flex-wrap gap-3 justify-center">
                {currentPlayer.hand.map(card => (
                  <TarotCard
                    key={card.id}
                    card={card}
                    onClick={() => {
                      if (canPlayCard(card)) {
                        if (gameState.phase === 'opening') {
                          handleOpeningCardSelect(card);
                        } else {
                          handlePlayCard(card);
                        }
                      }
                    }}
                    disabled={!canPlayCard(card)}
                    selected={selectedCard?.id === card.id}
                  />
                ))}
              </div>
              
              {gameState.phase === 'opening' && (
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  Click a suit card to play for the opening. Higher card goes second.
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
              <Button size="lg" onClick={handleNewGame}>
                <Play className="mr-2" />
                Play Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
          <div className="rounded-lg border border-border/50 p-3">
            <h3 className="font-display text-foreground mb-1">Player 1</h3>
            <p>Cards in hand: {gameState.players[0].hand.length}</p>
          </div>
          <div className="rounded-lg border border-border/50 p-3">
            <h3 className="font-display text-foreground mb-1">Player 2</h3>
            <p>Cards in hand: {gameState.players[1].hand.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
