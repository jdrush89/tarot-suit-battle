# Tarot Card Game

A strategic two-player card game using a standard tarot deck where players compete to achieve exactly 21 points more than their opponent in any single suit.

**Experience Qualities**:
1. **Strategic** - Every card placement requires tactical thinking about suit totals and opponent's moves
2. **Mystical** - The tarot theme evokes an arcane, fortune-telling atmosphere
3. **Competitive** - Direct head-to-head gameplay with clear win conditions

**Complexity Level**: Light Application (multiple features with basic state) - Turn-based card game with hand management, deck shuffling, and score tracking across multiple piles

## Essential Features

### Deck & Hand Management
- Functionality: Initialize 78-card tarot deck, deal 5 cards to each player, handle draw/shuffle
- Purpose: Core game infrastructure
- Trigger: Game start and each turn end
- Progression: Shuffle deck → Deal 5 each → Draw after each turn → Reshuffle discard when empty
- Success criteria: Cards properly distributed, no duplicates, shuffle works correctly

### Card Playing System
- Functionality: Players play minor arcana cards to suit piles or pass
- Purpose: Core gameplay loop
- Trigger: Player's turn
- Progression: Select card → Choose pile (auto-assigned by suit) → Card added to pile → Update scores → Draw card → Switch turns
- Success criteria: Cards only playable to matching suit piles, scores update correctly

### Score Tracking & Win Detection
- Functionality: Track each player's total in each suit, detect 21-point lead victory
- Purpose: Win condition
- Trigger: After each card play
- Progression: Calculate pile totals → Compare player totals per suit → Check for 21 difference → Declare winner
- Success criteria: Accurate math, instant win detection when condition met

### Opening Round
- Functionality: Both players play one suit card to determine first player
- Purpose: Fair turn order determination
- Trigger: Game start after initial deal
- Progression: Each player selects suit card → Compare values → Higher value goes first (no suit card = goes first)
- Success criteria: Correct first player determination

## Edge Case Handling
- **Empty deck**: Shuffle discard pile into new deck
- **No playable cards**: Player can pass their turn
- **No suit cards for opening**: That player automatically goes first
- **Tie in opening**: Player 1 goes first

## Design Direction
Mystical and arcane with a vintage playing card aesthetic. Dark, rich colors evoke candlelit fortune-telling sessions.

## Color Selection
- **Primary Color**: oklch(0.45 0.15 280) - Deep purple for mystical atmosphere
- **Secondary Colors**: oklch(0.25 0.05 280) - Dark plum for backgrounds, oklch(0.85 0.05 60) - Aged parchment for cards
- **Accent Color**: oklch(0.75 0.18 50) - Warm gold for highlights and important elements
- **Foreground/Background Pairings**:
  - Background (Dark Plum): Parchment text - Ratio 5.2:1 ✓
  - Card (Parchment): Dark text oklch(0.2 0.02 60) - Ratio 7.1:1 ✓
  - Accent (Gold): Dark text - Ratio 4.8:1 ✓

## Font Selection
Typefaces should feel historic and mystical, like ancient manuscripts. Playfair Display for headers, crimson-inspired serif for card text.

- **Typographic Hierarchy**:
  - H1 (Game Title): Playfair Display Bold/32px/tight
  - H2 (Player Names): Playfair Display SemiBold/20px/normal
  - Card Names: Georgia/14px/normal
  - Score Text: Georgia Bold/16px/normal
  - UI Text: Georgia/14px/normal

## Animations
Subtle card movements and transitions that feel like physical card handling - cards sliding into piles, gentle hover lifts, smooth dealing animations.

## Component Selection
- **Components**: Card component (custom), Button for pass/actions, Badge for scores
- **Customizations**: Custom card component with suit symbols, pile areas with drop zones
- **States**: Cards - default/hover/selected/disabled, Buttons - default/hover/active/disabled
- **Icon Selection**: Phosphor icons for suits if needed, simple geometric shapes
- **Spacing**: gap-4 for card hands, gap-6 between major sections, p-4 for card padding
- **Mobile**: Vertical layout with scrollable hand, stacked piles
