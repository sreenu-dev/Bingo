import { Component, computed, signal } from '@angular/core';
import { CARDS } from './cards';

const SIZE = 6;

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function winningSquares(marked: ReadonlySet<number>): Set<number> {
  const lines: number[][] = [];
  for (let i = 0; i < SIZE; i++) {
    lines.push(
      Array.from({ length: SIZE }, (_, j) => i * SIZE + j),
      Array.from({ length: SIZE }, (_, j) => j * SIZE + i),
    );
  }
  lines.push(
    Array.from({ length: SIZE }, (_, i) => i * SIZE + i),
    Array.from({ length: SIZE }, (_, i) => i * SIZE + SIZE - 1 - i),
  );
  return new Set(lines.filter((line) => line.every((square) => marked.has(square))).flat());
}

@Component({
  selector: 'app-game',
  styleUrl: './game.css',
  templateUrl: './game.html',
})
export class Game {
  protected readonly card = {
    ...CARDS[0],
    questions: shuffle(CARDS[0].questions),
  };
  protected readonly columns = ['A', 'B', 'C', 'D', 'E', 'F'];
  protected readonly previewIndex = signal<number | null>(null);
  protected readonly marks = signal<ReadonlySet<number>>(new Set());
  protected readonly winners = computed(() => winningSquares(this.marks()));

  protected preview(index: number): void {
    this.previewIndex.set(index);
  }

  protected toggle(index: number): void {
    this.preview(index);
    const updated = new Set(this.marks());
    updated.has(index) ? updated.delete(index) : updated.add(index);
    this.marks.set(updated);
  }

  protected reset(): void {
    this.marks.set(new Set());
  }
}
