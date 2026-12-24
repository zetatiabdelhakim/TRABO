# Build TRABO: a premium two-player mobile web game

Build TRABO (TRAitor + BAll), a complete two-player strategy game played by two people on one phone. Tagline: **"One ball. No loyalty."** The game design is finished and tested, so don't change the rules. Your job is to make it beautiful, clear and solid.

## How to work

1. Use the `frontend-design` skill for all visual work.
2. Look for an installed skill about luxury or premium game design. If there is none, create a short one at `.claude/skills/luxury-game-design/SKILL.md` from the "Name and logo" and "Look and feel" sections below, then follow it.
3. **Checkpoint 1:** build only the home screen and a static game screen. Show me and wait for my OK.
4. **Checkpoint 2:** make the full game playable. Show me again before the final polish.
5. Between checkpoints, make small decisions yourself. Ask me only if something would change the rules or the screens.

## Name and logo

The name is always written **TRABO**. The logo is "the dial": an ivory ball inside a gold ring cut into three pieces, with lengths of exactly 1, 2 and 3. In the wordmark, the O is the dial. The logo never has eyes.

Use these exact drawings. Don't redesign them.

`icon.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="TRABO">
  <rect width="240" height="240" fill="#101113"/>
  <g fill="none" stroke="#C9B083" stroke-width="10" stroke-linecap="round">
    <path d="M134.12 47.36A74 74 0 0 1 184.09 83.00"/>
    <path d="M193.28 109.70A74 74 0 0 1 120.00 194.00"/>
    <path d="M92.28 188.61A74 74 0 0 1 105.88 47.36"/>
  </g>
  <circle cx="120" cy="120" r="27" fill="#F2ECE0"/>
</svg>
```

`wordmark.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 346 80" role="img" aria-label="TRABO">
  <g fill="none" stroke="#F2ECE0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M8 8h44M30 8v64"/>
    <path d="M78 72V8h20a17 17 0 0 1 0 34H78M98 42l18 30"/>
    <path d="M138 72l25-64l25 64"/>
    <path d="M212 8h20a15.500 15.500 0 0 1 0 31h-20zM212 39h23a16.500 16.500 0 0 1 0 33h-23z"/>
  </g>
  <g fill="none" stroke="#C9B083" stroke-width="5" stroke-linecap="round">
    <path d="M312.11 8.59A32 32 0 0 1 333.71 24.00"/>
    <path d="M337.69 35.55A32 32 0 0 1 306.00 72.00"/>
    <path d="M294.01 69.67A32 32 0 0 1 299.89 8.59"/>
  </g>
  <circle cx="306" cy="40" r="12" fill="#F2ECE0"/>
</svg>
```

- Make the favicon and the app icons (180, 192 and 512 px PNG) from `icon.svg`. Keep the background square, because the phone rounds the corners itself.
- When the app opens, the three ring pieces draw themselves in order (1, 2, 3), then the ball lands in the center. Once, in under 1.2 seconds, and skippable with a tap.
- Reuse the ring as a quiet detail: for example, it can show the time left around each player's avatar.

## Technical limits

- Only HTML, CSS and vanilla JavaScript (ES modules). No framework, library, build step or backend.
- Mobile first: design for 375 × 667, check 320 and 430 wide, then center it nicely on desktop.
- Lean code that a human can easily read: small functions, clear names, no features I didn't ask for.
- Suggested files: `index.html`, `style.css`, `rules.js`, `clock.js`, `app.js`, plus the manifest, icons and service worker.
- Installable on the home screen (iPhone included) and playable offline. Respect the safe areas and prevent double-tap zoom and page scrolling during a game.
- Save names, avatars, colors, settings and the match score in `localStorage`. The game must still work if storage is unavailable.

## The rules

- The board is **9 × 7 (Quick)** or **11 × 9 (Master)**, as rows × columns. Every square holds 1, 2 or 3. Numbers are random but mirrored by a half turn, so both players see the same board from their side.
- There is **one shared ball**. It starts in the center, always on a 1.
- **Jump:** you must move the ball exactly the number under it, in one of 8 directions. It passes over the squares in between.
- **Change:** the square the ball just left goes 1→2→3→1.
- **Win:** send the ball past your opponent's edge. An exact landing isn't needed: from the last row 1, 2 or 3 scores, from the second-to-last 2 or 3, from the third-to-last only 3. Diagonal goals count if the ball stays within the side edges.
- The ball can't leave through the sides or past your own edge. A legal move always exists.
- The starter changes after every game in a match.

Use this tested code as `rules.js`. Don't rewrite its logic:

```js
// rules.js: pure game logic, no DOM. Player 0 attacks row -1 (top), player 1 attacks row `rows` (bottom).
export const SIZES = { quick: { rows: 9, cols: 7 }, master: { rows: 11, cols: 9 } };
const DIRS = [[1, 0], [1, -1], [1, 1], [0, -1], [0, 1], [-1, 0], [-1, -1], [-1, 1]]; // [forward, sideways]

// Every legal jump: { r, c, goal }. The only edge the ball may cross is the opponent's.
export function legalMoves({ rows, cols, cells, ball, turn }) {
  const n = cells[ball.r * cols + ball.c], up = turn === 0 ? -1 : 1;
  return DIRS.map(([f, s]) => ({ r: ball.r + f * up * n, c: ball.c + s * n, f }))
    .filter(m => m.c >= 0 && m.c < cols)
    .map(m => ({ r: m.r, c: m.c, goal: m.f === 1 && (m.r < 0 || m.r >= rows) }))
    .filter(m => m.goal || (m.r >= 0 && m.r < rows));
}

// Returns a new state. The square left behind goes 1→2→3→1.
export function play(state, move) {
  const cells = state.cells.slice(), i = state.ball.r * state.cols + state.ball.c;
  cells[i] = cells[i] % 3 + 1;
  return { ...state, cells, ball: { r: move.r, c: move.c }, turn: 1 - state.turn, winner: move.goal ? state.turn : null };
}

// 1 = player to move can force a win within `depth` turns, -1 = will be beaten, 0 = undecided.
export function forced(state, depth, alpha = -1, beta = 1) {
  if (depth === 0) return 0;
  const moves = legalMoves(state);
  if (moves.some(m => m.goal)) return 1;
  let best = -1;
  for (const m of moves) {
    best = Math.max(best, -forced(play(state, m), depth - 1, -beta, -alpha));
    alpha = Math.max(alpha, best);
    if (alpha >= beta) break;
  }
  return best;
}

// Random numbers, mirrored by a half turn so both players see the same board. Center is always 1.
export function newGame({ rows, cols }, starter = 0, depth = 12) {
  const total = rows * cols, mid = (total - 1) / 2, cells = Array(total).fill(1);
  for (let i = 0; i < mid; i++) cells[i] = cells[total - 1 - i] = 1 + Math.floor(Math.random() * 3);
  const state = { rows, cols, cells, ball: { r: (rows - 1) / 2, c: (cols - 1) / 2 }, turn: starter, winner: null };
  return forced(state, depth) === 0 ? state : newGame({ rows, cols }, starter, depth);
}
```

`newGame` rejects any board where someone can force a win within 12 turns. It takes a few milliseconds on a computer; run it before the game screen appears.

## The turn and the chess clock

- Time controls, written as minutes + seconds added per move: **3 + 2**, **5 + 3**, **10 + 0**. Default: 3 + 2 on Quick, 5 + 3 on Master.
- One turn goes like this:
  1. The legal landing squares are marked. If the player can score, the goal edge is marked and can be tapped.
  2. The player taps a destination. Their clock stops and gains the added seconds.
  3. The ball jumps, and the square it left changes number.
  4. The board turns so the next player attacks upward, with every number upright for them.
  5. The next player's clock starts only when the board has finished turning.
- Don't put a "pass the phone" screen between turns: nothing is hidden, so it would only slow the game.
- The first clock starts after a "Tap to start" screen that names the starter.
- Measure time with timestamps, not by counting interval ticks. Show tenths of a second under 10 seconds, with a calm but clear warning.
- At 0:00 the player loses on time.
- Pause stops the clock and hides the board, so nobody gets free thinking time. Pause automatically when the app goes to the background.

## Screens

**1. Home**
- The TRABO wordmark, the tagline, both players (avatar, name, color), the board size, the time control, and one clear Play button.
- Links to Rules and Settings.
- A footer that is always visible on this screen: **"Made by Abdelhakim Zetati"** with an elegant, thin gray infinity sign (∞), drawn as an SVG. A slow light may travel along its line.

**2. Player setup**
- A name, an avatar and a color for each player.
- Avatars: 8 original emblems drawn as thin-line SVGs, one family, like engraved seals: moon, flame, wave, key, palm, star, crown, eye.
- Colors: 8 deep, muted tones such as ivory, champagne, oxblood, emerald, sapphire, smoke, plum and copper. The two players can't pick the same color.

**3. Game**
- The board is the hero and fills the width. The current player's clock and avatar are at the bottom, the opponent's at the top.
- It must be obvious at a glance whose turn it is, where the ball is, which number it is on and where it can go.
- Small Pause button. Resign is inside the pause screen, with a confirmation.

**4. Result**
- Who won and how (goal, time or resignation), the match score, Rematch and Home.

**5. Rules**
- The three rules in very few words: Jump, Change, Win. Each has a small animated example, followed by a mini board to try.
- One key tip: "You aren't only moving the ball. You're choosing your opponent's next jump."
- Can be opened from Home and from the pause screen.

**6. Settings**
- Board size, time control, sound on or off, and reset match score. Board size and time control are the same settings as on Home.

## Look and feel

- **Luxury and calm**, like a fine watch or a handmade chess set. Not a casino and not a typical mobile game.
- Colors come from the logo: near-black `#101113`, ivory `#F2ECE0`, soft gold `#C9B083`, plus a few dark neutrals for depth. Gold is used rarely, for what matters most. The board feels like real stone or lacquer, with ivory numbers.
- An elegant display typeface for the name and numbers, and a quiet one for everything else. Bundle the font files so they work offline. The digits 1, 2 and 3 must be impossible to confuse, and the clock digits must not shift as they change.
- Lots of empty space, thin lines and precise alignment. No neon, purple gradients, glassmorphism, emoji or confetti.
- Motion feels heavy and precise. The jump has weight, the number turns like a watch part, and the board turns smoothly. A full turn animation stays under about 700 ms. Respect `prefers-reduced-motion`.
- Sound is short and soft, made with the Web Audio API: stone, wood, a fine click. The app must work perfectly with sound off.
- **The humor is dry and lives in the ball.** It is the same plain ivory ball as in the logo, with no face most of the time. Two tiny eyes open only at key moments: when it lands in a dangerous place, just before a goal, and on the result screen. It can hesitate slightly before a bad move or lean toward the goal it prefers. Now and then it says one short line, such as "I was never yours." or "Bold. Wrong, but bold." Write about 20 and never cover the board with them.

## Don't build

Computer opponent, online play, accounts, ads, purchases, undo or statistics.

## Done means

- I can play full matches on both sizes with all three time controls, with no errors in the console.
- These are checked by tests or by actually playing: the 1→2→3→1 change, scoring from each of the last three rows, no exit through the sides or your own edge, the mirrored board, the 1 in the center, the added seconds, losing on time, the automatic pause, and the change of starter.
- Every screen fits at 375 × 667 without scrolling during a game, and at 320 wide nothing overlaps. Look at real screenshots before you say it's finished.
- You tell me how to run it locally, open it on my phone and publish it for free on GitHub Pages.
