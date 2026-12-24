// The chess clock. It compares timestamps, so a slow or sleeping phone can't make it drift.
export const TIMES = {
  '3+2': { minutes: 3, seconds: 2 },
  '5+3': { minutes: 5, seconds: 3 },
  '10+0': { minutes: 10, seconds: 0 },
};

export class Clock {
  constructor(time) {
    this.full = TIMES[time].minutes * 60000;
    this.added = TIMES[time].seconds * 1000;
    this.banked = [this.full, this.full]; // time left when each player's clock last stopped
    this.running = null;
    this.since = 0;
  }

  left(player, now = performance.now()) {
    const spent = this.running === player ? now - this.since : 0;
    return Math.max(0, this.banked[player] - spent);
  }

  start(player, now = performance.now()) {
    this.stop(now);
    this.running = player;
    this.since = now;
  }

  stop(now = performance.now()) {
    if (this.running === null) return;
    this.banked[this.running] = this.left(this.running, now);
    this.running = null;
  }

  // The seconds a player gains for a move.
  reward(player) {
    this.banked[player] += this.added;
  }
}

// 2:41, then 9.9 and tenths under ten seconds. Rounded up, so zero means zero.
export function formatTime(ms) {
  if (ms < 10000) return Math.min(9.9, Math.ceil(ms / 100) / 10).toFixed(1);
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
