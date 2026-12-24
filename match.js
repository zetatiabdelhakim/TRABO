// What the phone remembers between games: players, settings and the match score.
const KEY = 'trabo';

const newMatch = () => ({
  players: [
    { name: '', emblem: 'moon', color: 'sapphire' },
    { name: '', emblem: 'flame', color: 'oxblood' },
  ],
  size: 'quick',
  time: '3+2',
  sound: true,
  score: [0, 0],
  starter: 0,
});

// The players never share an emblem. If a saved match says so, they go back to moon and flame.
function withTwoEmblems(match) {
  const [first, second] = match.players;
  if (first.emblem !== second.emblem) return match;
  return { ...match, players: [{ ...first, emblem: 'moon' }, { ...second, emblem: 'flame' }] };
}

// Storage can be missing or blocked. The game then simply forgets when it closes.
export function load() {
  try {
    return withTwoEmblems({ ...newMatch(), ...JSON.parse(localStorage.getItem(KEY)) });
  } catch {
    return newMatch();
  }
}

export function save(match) {
  try {
    localStorage.setItem(KEY, JSON.stringify(match));
  } catch { /* nothing to do */ }
}

export function afterGame(match, winner) {
  const score = match.score.map((points, player) => points + (player === winner));
  return { ...match, score, starter: 1 - match.starter };
}
