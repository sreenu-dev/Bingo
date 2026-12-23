import { Component, computed, signal } from '@angular/core';
import { CARDS, CardId } from './cards';

const SIZE = 6;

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
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly cards = CARDS;
  protected readonly columns = ['A', 'B', 'C', 'D', 'E', 'F'];
  protected readonly selectedId = signal<CardId>('corporate');
  protected readonly previewIndex = signal<number | null>(null);
  protected readonly marks = signal<Record<CardId, ReadonlySet<number>>>({
    corporate: new Set(),
    funny: new Set(),
  });
  protected readonly selectedCard = computed(() => this.cards.find((card) => card.id === this.selectedId())!);
  protected readonly selectedMarks = computed(() => this.marks()[this.selectedId()]);
  protected readonly winners = computed(() => winningSquares(this.selectedMarks()));

  protected selectCard(id: CardId): void {
    this.selectedId.set(id);
    this.previewIndex.set(null);
  }

  protected preview(index: number): void {
    this.previewIndex.set(index);
  }

  protected toggle(index: number): void {
    this.preview(index);
    const updated = new Set(this.selectedMarks());
    if (updated.has(index)) {
      updated.delete(index);
    } else {
      updated.add(index);
    }
    this.marks.update((marks) => ({ ...marks, [this.selectedId()]: updated }));
  }

  protected reset(): void {
    this.marks.update((marks) => ({ ...marks, [this.selectedId()]: new Set<number>() }));
  }
}
