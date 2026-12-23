import { TestBed } from '@angular/core/testing';
import { CARDS } from './cards';
import { Game, winningSquares } from './game';
import { Host, HOST_SESSION_KEY, randomUnaskedIndex } from './host';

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
  it('provides only the complete Funny & embarrassing card', () => {
    expect(CARDS).toHaveLength(1);
    expect(CARDS[0].id).toBe('funny');
    expect(CARDS[0].questions).toHaveLength(36);
  });

  it('shows and removes bingo, and resets the card', async () => {
    await TestBed.configureTestingModule({ imports: [Game] }).compileComponents();
    const fixture = TestBed.createComponent(Game);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const squares = () => Array.from(root.querySelectorAll<HTMLButtonElement>('.square'));
    const click = async (button: HTMLButtonElement) => {
      button.click();
      await fixture.whenStable();
    };

    for (let i = 0; i < 6; i++) await click(squares()[i]);
    expect(root.querySelector('[role="status"]')?.textContent).toContain('BINGO!');
    await click(squares()[0]);
    expect(root.querySelector('[role="status"]')?.textContent).not.toContain('BINGO!');
    await click(root.querySelector<HTMLButtonElement>('.reset')!);
    expect(root.querySelector('.progress')?.textContent).toContain('0');
  });

  it('previews the complete question without marking it', async () => {
    await TestBed.configureTestingModule({ imports: [Game] }).compileComponents();
    const fixture = TestBed.createComponent(Game);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const firstSquare = root.querySelector<HTMLButtonElement>('.square')!;
    firstSquare.dispatchEvent(new Event('mouseenter'));
    await fixture.whenStable();
    expect(root.querySelector('.question-preview')?.textContent).toContain(CARDS[0].questions[0]);
    expect(firstSquare.getAttribute('aria-pressed')).toBe('false');
  });
});

describe('random host questions', () => {
  it('chooses only unasked questions and stops when all are used', () => {
    const asked = new Set([0, 2, 3]);
    expect(randomUnaskedIndex(asked, 4, () => 0)).toBe(1);
    expect(randomUnaskedIndex(new Set([0, 1, 2, 3]), 4)).toBeNull();
  });

  it('stores asked questions in session storage and resets them', async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const draw = root.querySelector<HTMLButtonElement>('.primary')!;
    draw.click();
    await fixture.whenStable();

    const saved = JSON.parse(sessionStorage.getItem(HOST_SESSION_KEY)!);
    expect(saved.asked).toHaveLength(1);
    expect(saved.current).toBe(saved.asked[0]);

    root.querySelector<HTMLButtonElement>('.reset-session')!.click();
    await fixture.whenStable();
    expect(sessionStorage.getItem(HOST_SESSION_KEY)).toBeNull();
    expect(root.querySelector('.question')).toBeNull();
  });
});
