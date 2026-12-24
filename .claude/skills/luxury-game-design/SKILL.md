---
name: luxury-game-design
description: Visual rules for TRABO, a calm, premium two-player board game. Use for any work on its screens, board, ball, motion, sound, icons or copy.
---

# Luxury game design for TRABO

Think of a fine watch or a handmade chess set. Never a casino, never a typical mobile game.

## Logo

- The name is always written **TRABO**. The logo is "the dial": an ivory ball inside a gold ring cut into three pieces of length 1, 2 and 3. In the wordmark, the O is the dial.
- Use `icon.svg` and `wordmark.svg` exactly as drawn. The logo never has eyes. App icons keep a square background.
- On opening, the ring pieces draw in order (1, 2, 3), then the ball lands. Once, under 1.2 s, skippable with a tap.
- Reuse the ring as a quiet detail, such as the time left around an avatar.

## Color has a job

| Color | Hex | Job |
|---|---|---|
| Near-black | `#101113` | The table everything rests on |
| Ivory | `#F2ECE0` | The ball, the numbers, the one main button |
| Soft gold | `#C9B083` | Only what matters most: where you can go, time left |
| Dark neutrals | between the two | Stone, depth, quiet text |
| Player colors | 8 muted tones | A player's medallion and the edge they defend, nothing else |

If two things on a screen are gold for different reasons, one of them is wrong.

## Material

- The board is one slab of real-looking stone cut into squares, with ivory numbers engraved in it.
- Depth comes from fine grooves and contact shadows, not from glows, blurs or gradients.
- Avatars are one family of thin-line emblems, like engraved seals.

## Type

- An elegant display face for names and numbers, a quiet face for the rest. Font files are bundled.
- 1, 2 and 3 can't be confused at the smallest board size. Clock digits never shift.
- Sentence case. No tracked-out capitals, no labels above headings that don't need them.

## Space and line

- Plenty of empty space, hairlines, exact alignment. Remove one thing before calling a screen done.

## Motion and sound

- Heavy and precise. The jump has weight, a number turns like a watch part, the board turns smoothly. A full turn stays under 700 ms.
- Respect `prefers-reduced-motion`.
- Sounds are short and soft: stone, wood, a fine click. The game is complete without them.

## The ball

- Plain ivory, no face. Two tiny eyes open only at key moments: a dangerous landing, just before a goal, the result screen.
- It may hesitate before a bad move, or lean toward the goal it prefers.
- Its humor is dry, one short line now and then. It never covers the board.

## Never

Neon, purple gradients, glassmorphism, emoji, confetti.

## Check

Look at real screenshots at 320, 375 and 430 wide, and on desktop. At a glance: whose turn is it, where is the ball, which number is it on, where can it go?
