import { TestBed } from '@angular/core/testing';
import { App, winningSquares } from './app';
import { CARDS } from './cards';

describe('winningSquares', () => {
  it('recognizes rows, columns, and both diagonals', () => {
    for (const line of [
      [6, 7, 8, 9, 10, 11],
      [2, 8, 14, 20, 26, 32],
      [0, 7, 14, 21, 28, 35],
      [5, 10, 15, 20, 25, 30],
    ]) {
      expect(winningSquares(new Set(line))).toEqual(new Set(line));
    }
  });

  it('does not count incomplete lines and returns all overlapping winning squares', () => {
    expect(winningSquares(new Set([0, 1, 2, 3, 4])).size).toBe(0);
    expect(winningSquares(new Set([0, 1, 2, 3, 4, 5, 6, 12, 18, 24, 30])).size).toBe(11);
  });
});

describe('Bingo app', () => {
  it('provides both complete source cards', () => {
    expect(CARDS.map((card) => card.questions.length)).toEqual([36, 36]);
  });

  it('shows and removes bingo, and keeps marks separate when switching cards', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const squares = () => Array.from(root.querySelectorAll<HTMLButtonElement>('.square'));
    const cards = () => Array.from(root.querySelectorAll<HTMLButtonElement>('.card-option'));
    const click = async (button: HTMLButtonElement) => {
      button.click();
      await fixture.whenStable();
    };

    for (let i = 0; i < 6; i++) await click(squares()[i]);
    expect(root.querySelector('[role="status"]')?.textContent).toContain('BINGO!');
    await click(cards()[1]);
    expect(squares()[0].getAttribute('aria-pressed')).toBe('false');
    expect(root.querySelector('[role="status"]')?.textContent).not.toContain('BINGO!');
    await click(squares()[10]);
    await click(cards()[0]);
    expect(squares()[0].getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('[role="status"]')?.textContent).toContain('BINGO!');
    await click(squares()[0]);
    expect(root.querySelector('[role="status"]')?.textContent).not.toContain('BINGO!');
    await click(root.querySelector<HTMLButtonElement>('.reset')!);
    expect(root.querySelector('.progress')?.textContent).toContain('0');
    await click(cards()[1]);
    expect(squares()[10].getAttribute('aria-pressed')).toBe('true');
  });

  it('previews the complete question without marking it and clears the preview on card change', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const firstSquare = root.querySelector<HTMLButtonElement>('.square')!;
    firstSquare.dispatchEvent(new Event('mouseenter'));
    await fixture.whenStable();
    expect(root.querySelector('.question-preview')?.textContent).toContain(CARDS[0].questions[0]);
    expect(firstSquare.getAttribute('aria-pressed')).toBe('false');
    root.querySelectorAll<HTMLButtonElement>('.card-option')[1].click();
    await fixture.whenStable();
    expect(root.querySelector('.question-preview')?.textContent).toContain('Hover, focus, or tap');
  });
});
