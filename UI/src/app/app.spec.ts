import { TestBed } from '@angular/core/testing';
import { CARDS } from './cards';
import { Game, shuffle, winningSquares } from './game';
import {
  Host,
  HOST_ACCESS_SESSION_KEY,
  HOST_SESSION_KEY,
  formatDuration,
  randomUnaskedIndex,
} from './host';

describe('shuffle', () => {
  it('returns a shuffled copy without mutating the original items', () => {
    const items = ['a', 'b', 'c', 'd'];

    expect(shuffle(items, () => 0)).toEqual(['b', 'c', 'd', 'a']);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
  });
});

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
    const firstQuestion = firstSquare.getAttribute('title');
    firstSquare.dispatchEvent(new Event('mouseenter'));
    await fixture.whenStable();
    expect(CARDS[0].questions).toContain(firstQuestion);
    expect(root.querySelector('.question-preview')?.textContent).toContain(firstQuestion);
    expect(firstSquare.getAttribute('aria-pressed')).toBe('false');
  });
});

describe('random host questions', () => {
  it('formats countdown values as minutes and seconds', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65)).toBe('01:05');
  });

  it('chooses only unasked questions and stops when all are used', () => {
    const asked = new Set([0, 2, 3]);
    expect(randomUnaskedIndex(asked, 4, () => 0)).toBe(1);
    expect(randomUnaskedIndex(new Set([0, 1, 2, 3]), 4)).toBeNull();
  });

  it('requires the host key before showing host controls', async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector<HTMLInputElement>('#host-key')!;
    const submit = () => {
      root.querySelector<HTMLFormElement>('.access-form')!.dispatchEvent(
        new SubmitEvent('submit', { bubbles: true, cancelable: true }),
      );
    };

    expect(root.querySelector('.prompt-panel')).toBeNull();
    input.value = '1111';
    input.dispatchEvent(new Event('input'));
    submit();
    await fixture.whenStable();
    expect(root.querySelector('.access-error')?.textContent).toContain('not correct');
    expect(root.querySelector('.prompt-panel')).toBeNull();

    input.value = '8464';
    input.dispatchEvent(new Event('input'));
    submit();
    await fixture.whenStable();
    expect(root.querySelector('.prompt-panel')).not.toBeNull();
    expect(sessionStorage.getItem(HOST_ACCESS_SESSION_KEY)).toBe('unlocked');
  });

  it('stores asked questions in session storage and resets them', async () => {
    sessionStorage.setItem(HOST_ACCESS_SESSION_KEY, 'unlocked');
    sessionStorage.removeItem(HOST_SESSION_KEY);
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

  it('keeps the current question on screen when its timer expires', async () => {
    sessionStorage.setItem(HOST_ACCESS_SESSION_KEY, 'unlocked');
    sessionStorage.removeItem(HOST_SESSION_KEY);
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const timerInput = root.querySelector<HTMLInputElement>('#question-time')!;
    timerInput.value = '5';
    timerInput.dispatchEvent(new Event('input'));

    vi.useFakeTimers();
    try {
      root.querySelector<HTMLButtonElement>('.host-actions .primary')!.click();
      fixture.detectChanges();
      const question = root.querySelector('.question')?.textContent;

      vi.advanceTimersByTime(5_000);
      fixture.detectChanges();

      expect(root.querySelector('.question')?.textContent).toBe(question);
      expect(root.querySelector('.question-timer strong')?.textContent).toBe('00:00');
      expect(root.querySelector('.question-timer')?.textContent).toContain("TIME'S UP");
      expect(JSON.parse(sessionStorage.getItem(HOST_SESSION_KEY)!).asked).toHaveLength(1);
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });
});
