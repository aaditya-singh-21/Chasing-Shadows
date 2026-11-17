import { ACCESS, LAMP, clamp } from '../data/opening.ts';

export class LampPuzzle {
  readonly tuning: { [K in keyof typeof LAMP]: number };
  x: number;
  on = true;
  alignment = 0;

  constructor(tuning: { [K in keyof typeof LAMP]: number } = LAMP) {
    this.tuning = tuning;
    this.x = tuning.initial;
  }

  projection(playerX: number): number {
    return playerX + (playerX - this.x) * this.tuning.projection;
  }
  distance(playerX: number): number {
    return Math.abs(this.projection(playerX) - this.tuning.target);
  }
  move(x: number): void {
    if (Number.isFinite(x)) this.x = clamp(x, this.tuning.min, this.tuning.max);
  }

  update(dt: number, playerX: number, solved: boolean, blocked = false): boolean {
    if (solved) {
      this.alignment = 0;
      return false;
    }
    this.alignment =
      this.on && !blocked && this.distance(playerX) < this.tuning.tolerance
        ? Math.min(1, this.alignment + dt / this.tuning.holdSeconds)
        : Math.max(0, this.alignment - dt * 2);
    return this.alignment >= 1;
  }
}

export class AccessPuzzle {
  input: number[] = [];
  time = 0;
  reset(): void {
    this.input = [];
    this.time = 0;
  }

  enter(symbol: number): 'invalid' | 'wrong' | 'progress' | 'complete' {
    if (!Number.isInteger(symbol) || symbol < 0 || symbol >= ACCESS.symbols.length)
      return 'invalid';
    if (ACCESS.sequence[this.input.length] !== symbol) {
      this.reset();
      return 'wrong';
    }
    this.input.push(symbol);
    return this.input.length === ACCESS.sequence.length ? 'complete' : 'progress';
  }
}
