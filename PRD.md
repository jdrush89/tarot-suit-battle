# Tarot Duel

A strategic two-player card game using a standard tarot deck where players compete to achieve exactly 21 points more than their opponent in any single suit.

**Experience Qualities**:
1. **Strategic** - Every card placement requires tactical thinking about suit totals, court card abilities, and Major Arcana timing
2. **Mystical** - The tarot theme evokes an arcane, fortune-telling atmosphere with rich purple and gold visuals
3. **Competitive** - Direct head-to-head gameplay with complex card interactions and counter-play options

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views) - Features 22 unique Major Arcana effects, 4 court card special abilities, pile protection, suit blocking, and interactive card selection dialogs

## Essential Features

### Core Card System
- Functionality: 78-card tarot deck with Minor Arcana (A-10 + Court cards) and Major Arcana
- Purpose: Complete tarot deck for strategic gameplay
- Trigger: Game initialization
- Progression: Shuffle deck → Deal 5 each → Deal 4 face-up cards → Play cards → Choose draw (face-up or deck) → Win condition check
- Success criteria: All cards properly valued and playable

### Draw System
- Functionality: After playing or passing, player chooses to draw from 4 always-visible face-up cards or blindly from deck
- Purpose: Adds strategic element to draw phase, allowing informed card selection; face-up cards and discard pile always visible for strategic planning
- Trigger: End of each turn during playing phase
- Progression: Turn ends → Player picks from always-visible face-up card area OR draws from deck → Card added to hand → Face-up pool refilled → Next player's turn
- Success criteria: Face-up pool maintains 4 cards, player can see all face-up cards at all times

### Discard Pile Viewing
- Functionality: Clickable discard pile showing top 3 cards, opens dialog to view full pile contents
- Purpose: Allows strategic planning based on what cards are no longer in play
- Trigger: Click on discard pile stack
- Progression: Click pile → Dialog opens → Shows all discarded cards (newest first) → Close dialog
- Success criteria: Full discard pile visible in scrollable dialog, clear card representations

### Major Arcana Preview
- Functionality: Hovering on any Major Arcana card shows a larger, more detailed preview
- Purpose: Improves readability of Major Arcana effects, especially on small cards
- Trigger: Mouse hover on any Major Arcana card (in hand, piles, discard, AI turn display, game log)
- Progression: Hover → Preview appears → Shows full card art, name, and effect description → Hover out → Preview closes
- Success criteria: Preview appears quickly (200ms delay), shows complete effect text

### Game Log & Opponent Actions
- Functionality: Track all plays and draws in a viewable log; display opponent's last played card and drawn card prominently
- Purpose: Enables players to understand what opponents did during their turn, especially in AI mode where the turn happens automatically
- Trigger: Every card play, draw, or pass action
- Progression: Action occurs → Log entry added → Opponent action display shows cards played/drawn → Player can dismiss or view full log
- Success criteria: All actions logged with card details, opponent actions clearly visible with card images

### Court Card Abilities
- **Daughter**: Worth 1 or 10, player chooses when played
- **Son**: Worth the same as the smallest numeric card on that pile (0 if alone)
- **Mother**: Worth 0 but protects the pile from opponent's Major Arcana effects
- **Father**: Worth the same as the largest numeric card on that pile (0 if alone)

### Major Arcana System (22 cards)
Each Major Arcana has a unique effect:
- **The Fool (0)**: Discard any number of cards and draw that many
- **The Magician (I)**: Cancel another Major Arcana when opponent plays it
- **The High Priestess (II)**: Block a suit from being played for 4 turns
- **The Empress (III)**: Draw 2 cards immediately
- **The Emperor (IV)**: Swap one of your piles with opponent's pile
- **The Hierophant (V)**: Halve any card's value in play (rounded up)
- **The Lovers (VI)**: View opponent's entire hand
- **The Chariot (VII)**: Draw until you have 1 more card than opponent
- **Strength (VIII)**: Play 2 additional cards this turn
- **The Hermit (IX)**: Block all Major Arcana for 2 turns
- **Wheel of Fortune (X)**: Play the bottom card of the deck
- **Justice (XI)**: Both players discard down to 3 cards
- **The Hanged Man (XII)**: Opponent discards 2 random cards
- **Death (XIII)**: Discard any card currently in play
- **Temperance (XIV)**: Take a card from a suit where opponent leads
- **The Devil (XV)**: Swap hands with opponent
- **The Tower (XVI)**: Double any card's value in play
- **The Star (XVII)**: Change a card's suit and play it immediately
- **The Moon (XVIII)**: Reduce target to win by 1
- **The Sun (XIX)**: Increase target to win by 1
- **Judgement (XX)**: Discard ALL cards of one suit from both piles
- **The World (XXI)**: Draw the top card from discard pile

### Wizard Mode
An advanced ruleset with stronger powers:

**Minor Arcana Powers (Wizard Mode):**
- **Ace**: Worth 11 when discarding to pay for Major Arcana
- **2**: Draw an extra card
- **3**: Move one of your cards to another pile (worth half value rounded up)
- **4**: Draw the top card of the discard pile
- **5**: Play a minor arcana if discarded (not yet implemented)
- **6**: Increase the value of a card in hand
- **7**: Reveal top card: minor = you draw, major = opponent draws
- **8**: Increase value of a played card of another suit
- **9**: Clear the gallery
- **10**: No special effect

**Major Arcana Powers (Wizard Mode):**
- **The Fool (0)**: Discard any cards, draw that many
- **The Magician (I)**: Cancel another Major Arcana
- **The High Priestess (II)**: Play with another card to change its suit
- **The Empress (III)**: Draw 5 cards
- **The Emperor (IV)**: Take opponent's card from a suit they lead in
- **The Hierophant (V)**: Halve a card's value (rounded up)
- **The Lovers (VI)**: View opponent's hand and take a card
- **The Chariot (VII)**: Turn all cards in hand into 7s of random suits
- **Strength (VIII)**: Play 2 other cards this turn
- **The Hermit (IX)**: ⭐ PERSISTENT - Match a card number in another pile to draw 2 cards
- **Wheel of Fortune (X)**: Play the top 3 cards of the deck
- **Justice (XI)**: Force opponent to discard down to 3 cards
- **The Hanged Man (XII)**: Opponent discards 2 random cards
- **Death (XIII)**: Discard a card in play (including Major Arcana)
- **Temperance (XIV)**: Swap one pile with opponent
- **The Devil (XV)**: Double a card's value
- **The Tower (XVI)**: ⭐ PERSISTENT - Play Major Arcana to any pile for half value
- **The Star (XVII)**: ⭐ PERSISTENT - Play minor cards to any pile for half value
- **The Moon (XVIII)**: ⭐ PERSISTENT - Draw a card when you discard
- **The Sun (XIX)**: ⭐ PERSISTENT - Play an extra card each turn
- **Judgement (XX)**: Discard all cards of one suit
- **The World (XXI)**: ⭐ PERSISTENT - Draw 1 extra card each turn

**Wizard Mode Cost System:**
To play Major Arcana in Wizard mode, you must discard numeric cards (1-10) totaling the Major's number or more. Aces count as 11 for this cost. Major Arcana can also be discarded for their number value.

**Wizard Mode Suit Bonuses:**
In Wizard mode, whoever is winning each suit gets a special bonus:
- **Cups**: Draw an extra card each turn
- **Swords**: Play an extra card each turn
- **Wands**: At end of turn, pick any card in play to reduce by 1 (min 0)
- **Pentacles**: Play Major Arcana without discarding cards

### Pile Protection System
- Functionality: Mother cards create shields preventing Major Arcana from affecting that pile
- Purpose: Strategic protection of valuable piles
- Trigger: When Mother card is played to a pile
- Progression: Mother played → Shield icon appears → Opponent cannot target pile with negative effects
- Success criteria: Protected piles reject targeting attempts with clear feedback

### Win Condition System
- Functionality: Dynamic win target (default 21, modified by Moon/Sun), real-time score tracking
- Purpose: Victory determination with variable goals
- Trigger: After each card play
- Progression: Calculate scores → Compare difference → Check against target → Declare winner
- Success criteria: Accurate tracking, instant detection, clear victory display

## Edge Case Handling
- **Empty deck**: Shuffle discard pile into new deck automatically
- **No playable cards**: Player can pass their turn and draw
- **Protected pile targeting**: Show "protected" message, keep pending action
- **Blocked suit play**: Prevent card from being played, show block indicator
- **Magician cancellation**: Prompt opponent with cancel option after Major Arcana play
- **Empty selections**: Disable confirm buttons until valid selection made

## Design Direction
Mystical and arcane with a vintage playing card aesthetic. Dark purple backgrounds evoke candlelit fortune-telling sessions, with gold accents highlighting important actions and winning conditions.

## Color Selection
- **Primary Color**: oklch(0.45 0.15 280) - Deep purple for mystical atmosphere and primary actions
- **Secondary Colors**: oklch(0.25 0.05 280) - Dark plum for backgrounds, oklch(0.88 0.04 60) - Aged parchment for cards
- **Accent Color**: oklch(0.75 0.18 50) - Warm gold for highlights, win conditions, and important elements
- **Suit Colors**: 
  - Cups: oklch(0.55 0.2 250) - Royal blue
  - Wands: oklch(0.6 0.2 30) - Warm orange
  - Pentacles: oklch(0.65 0.18 90) - Earth gold
  - Swords: oklch(0.5 0.1 220) - Steel blue
- **Foreground/Background Pairings**:
  - Background (Dark Purple): Parchment text - Ratio 5.2:1 ✓
  - Card (Parchment): Dark text oklch(0.2 0.02 60) - Ratio 7.1:1 ✓
  - Accent (Gold): Dark text - Ratio 4.8:1 ✓

## Font Selection
Playfair Display for headers creates a historic, mystical feel like ancient manuscripts. System serif (Georgia) for card text and UI elements ensures readability.

- **Typographic Hierarchy**:
  - H1 (Game Title): Playfair Display Bold/32px/tight
  - H2 (Section Headers): Playfair Display SemiBold/20px/normal
  - Card Names: System/14px/normal
  - Score Text: System Bold/18px/normal
  - Effect Descriptions: System/10px/normal

## Animations
Cards hover with subtle lift and scale for tactile feedback. Major Arcana effects trigger appropriate transitions (pile swaps, card movements). Dialogs animate in smoothly with framer-motion.

## Component Selection
- **Components**: Custom TarotCard, shadcn Dialog for choices, Button for actions, Badge for status
- **Customizations**: 
  - Card component with suit-colored borders, court card symbols, modification indicators
  - SuitPile with protection shields, block indicators, score comparison
  - Selection overlays for targeting cards in play
- **States**: 
  - Cards: default/hover/selected/disabled with clear visual distinction
  - Piles: normal/protected/blocked with icons
  - Actions: available/pending/blocked
- **Icon Selection**: Phosphor icons - Shield for protection, Prohibit for blocked, ArrowsClockwise for swaps
- **Spacing**: gap-3 for card hands, gap-4 between piles, p-4 for sections
- **Mobile**: Vertical layout with scrollable hand, 2x2 pile grid, bottom-sheet dialogs
