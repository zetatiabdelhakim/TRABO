// How players look: engraved medallions, the time ring and the score line.
export const EMBLEMS = ['moon', 'flame', 'wave', 'key', 'palm', 'star', 'crown', 'eye'];
export const COLORS = ['ivory', 'champagne', 'copper', 'oxblood', 'plum', 'sapphire', 'emerald', 'smoke'];

const RING = [ // the logo's ring pieces, with their lengths
  [1, 'M134.12 47.36A74 74 0 0 1 184.09 83.00'],
  [2, 'M193.28 109.70A74 74 0 0 1 120.00 194.00'],
  [3, 'M92.28 188.61A74 74 0 0 1 105.88 47.36'],
];

export const capitalize = word => word[0].toUpperCase() + word.slice(1);

// A player without a name is called after their emblem.
export const nameOf = player => player.name.trim() || capitalize(player.emblem);

export const medal = ({ emblem, color }) => `
  <svg class="seal" data-color="${color}" viewBox="0 0 48 48" aria-hidden="true">
    <circle class="enamel" cx="24" cy="24" r="24"/>
    <circle class="rim" cx="24" cy="24" r="22.500"/>
    <circle class="rays" cx="24" cy="24" r="11.500"/>
    <use href="#${emblem}"/>
  </svg>`;

// `left` is the share of time remaining, from 0 to 1. The ring empties piece by piece.
export function timeRing(left) {
  let start = 0;
  const pieces = RING.map(([length, d]) => {
    const lit = Math.min(Math.max(left * 6 - start, 0), length);
    start += length;
    return `<path d="${d}"/>` + (lit ? `<path class="lit" d="${d}" pathLength="${length}" stroke-dasharray="${lit} 9"/>` : '');
  });
  return `<svg class="ring" viewBox="40 40 160 160" aria-hidden="true">${pieces.join('')}</svg>`;
}

export function renderScore(element, { players, score }) {
  element.innerHTML = `<span></span><b>${score[0]}</b><i>–</i><b>${score[1]}</b><span></span>`;
  element.firstChild.textContent = nameOf(players[0]);
  element.lastChild.textContent = nameOf(players[1]);
}
