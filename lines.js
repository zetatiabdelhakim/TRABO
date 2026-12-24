// What the ball says. Dry, short, rare.
export const LINES = {
  danger: [ // it was just left where the opponent can score
    'Bold. Wrong, but bold.',
    'How generous.',
    'You’re sure? Too late.',
    'An interesting gift.',
    'I would have waited.',
    'This is awkward.',
    'I can see the edge.',
    'Noted. Regretted.',
  ],
  goal: [
    'I was never yours.',
    'It wasn’t loyalty. It was geometry.',
    'I’d have done it for anyone.',
    'You kept pointing. I went.',
    'One of you trusted me.',
    'Nothing personal. I just roll.',
  ],
  time: [
    'I had all day. You didn’t.',
    'The clock chose. I only watched.',
    'Thinking is also a move. A slow one.',
  ],
  resign: [
    'I hadn’t even decided yet.',
    'A quiet exit. I approve.',
    'We were just getting started.',
  ],
};

const last = {};

export function pickLine(moment) {
  const choices = LINES[moment].filter(line => line !== last[moment]);
  return last[moment] = choices[Math.floor(Math.random() * choices.length)];
}
