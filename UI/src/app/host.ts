import { Component, OnDestroy, computed, signal } from '@angular/core';
import { CARDS } from './cards';

export const HOST_SESSION_KEY = 'bingo-host-asked-funny';
export const HOST_ACCESS_SESSION_KEY = 'bingo-host-access';
const HOST_ACCESS_KEY = '8464';
const DEFAULT_QUESTION_SECONDS = 25;
const MIN_QUESTION_SECONDS = 5;
const MAX_QUESTION_SECONDS = 600;

interface HostSession {
  readonly asked: readonly number[];
  readonly current: number | null;
  readonly timerSeconds?: number;
  readonly timerRemaining?: number;
  readonly timerEndsAt?: number | null;
  readonly isPaused?: boolean;
}

function isValidQuestionIndex(value: unknown, questionCount: number): value is number {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) < questionCount;
}

export function randomUnaskedIndex(
  asked: ReadonlySet<number>,
  questionCount: number,
  random = Math.random,
): number | null {
  const remaining = Array.from({ length: questionCount }, (_, index) => index)
    .filter((index) => !asked.has(index));
  return remaining.length === 0 ? null : remaining[Math.floor(random() * remaining.length)];
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes.toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
}

@Component({
  selector: 'app-host',
  styleUrl: './host.css',
  templateUrl: './host.html',
})
export class Host implements OnDestroy {
  protected readonly questions = CARDS[0].questions;
  protected readonly accessKey = signal('');
  protected readonly accessError = signal('');
  protected readonly isUnlocked = signal(false);
  protected readonly asked = signal<ReadonlySet<number>>(new Set());
  protected readonly currentIndex = signal<number | null>(null);
  protected readonly isPaused = signal(false);
  protected readonly storageError = signal('');
  protected readonly timerSeconds = signal(DEFAULT_QUESTION_SECONDS);
  protected readonly timerRemaining = signal(DEFAULT_QUESTION_SECONDS);
  private timerEndsAt: number | null = null;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  protected readonly remaining = computed(() => this.questions.length - this.asked().size);
  protected readonly currentQuestion = computed(() => {
    const index = this.currentIndex();
    return index === null ? '' : this.questions[index];
  });
  protected readonly timerDisplay = computed(() => formatDuration(this.timerRemaining()));
  protected readonly timerExpired = computed(
    () => this.currentIndex() !== null && !this.isPaused() && this.timerRemaining() === 0,
  );

  constructor() {
    this.isUnlocked.set(this.hasHostAccess());
    if (this.isUnlocked()) {
      this.restore();
    }
  }

  protected updateAccessKey(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;

    const key = event.target.value.replace(/\D/g, '').slice(0, 4);
    event.target.value = key;
    this.accessKey.set(key);
  }

  protected updateTimer(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;

    const enteredSeconds = Number(event.target.value);
    if (
      Number.isInteger(enteredSeconds) &&
      enteredSeconds >= MIN_QUESTION_SECONDS &&
      enteredSeconds <= MAX_QUESTION_SECONDS
    ) {
      this.timerSeconds.set(enteredSeconds);
    }
  }

  protected commitTimer(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;

    const enteredSeconds = Number(event.target.value);
    const seconds = Number.isFinite(enteredSeconds)
      ? Math.round(Math.min(MAX_QUESTION_SECONDS, Math.max(MIN_QUESTION_SECONDS, enteredSeconds)))
      : DEFAULT_QUESTION_SECONDS;
    event.target.value = seconds.toString();
    this.timerSeconds.set(seconds);
  }

  protected unlockHost(event: SubmitEvent): void {
    event.preventDefault();
    if (this.accessKey() !== HOST_ACCESS_KEY) {
      this.accessError.set('That key is not correct. Please try again.');
      return;
    }

    try {
      sessionStorage.setItem(HOST_ACCESS_SESSION_KEY, 'unlocked');
    } catch {
      // Access still works for this page when the browser blocks session storage.
    }

    this.accessError.set('');
    this.isUnlocked.set(true);
    this.restore();
  }

  protected drawQuestion(): void {
    const nextIndex = randomUnaskedIndex(this.asked(), this.questions.length);
    if (nextIndex === null) return;

    const updated = new Set(this.asked());
    updated.add(nextIndex);
    this.asked.set(updated);
    this.currentIndex.set(nextIndex);
    this.isPaused.set(false);
    this.startTimer();
    this.save();
  }

  protected toggleBreak(): void {
    if (this.isPaused()) {
      this.isPaused.set(false);
      if (this.timerRemaining() > 0) {
        this.startTimer(this.timerRemaining());
      }
    } else {
      this.updateRemainingTime();
      this.stopTimer();
      this.isPaused.set(true);
    }
    this.save();
  }

  protected resetSession(): void {
    this.stopTimer();
    this.asked.set(new Set());
    this.currentIndex.set(null);
    this.isPaused.set(false);
    this.timerRemaining.set(this.timerSeconds());
    try {
      sessionStorage.removeItem(HOST_SESSION_KEY);
      this.storageError.set('');
    } catch {
      this.storageError.set('Your browser blocked session storage. This session could not be cleared.');
    }
  }

  private restore(): void {
    try {
      const saved = sessionStorage.getItem(HOST_SESSION_KEY);
      if (!saved) return;

      const parsed: unknown = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object' || !('asked' in parsed) || !('current' in parsed)) {
        throw new Error('Invalid saved host session');
      }

      const session = parsed as HostSession;
      if (
        !Array.isArray(session.asked) ||
        !session.asked.every((index) => isValidQuestionIndex(index, this.questions.length)) ||
        (session.current !== null && !isValidQuestionIndex(session.current, this.questions.length))
      ) {
        throw new Error('Invalid saved host session');
      }

      this.asked.set(new Set(session.asked));
      this.currentIndex.set(session.current);
      this.timerSeconds.set(
        isValidTimerSeconds(session.timerSeconds)
          ? session.timerSeconds
          : DEFAULT_QUESTION_SECONDS,
      );
      this.timerRemaining.set(
        Number.isInteger(session.timerRemaining) &&
          Number(session.timerRemaining) >= 0 &&
          Number(session.timerRemaining) <= this.timerSeconds()
          ? Number(session.timerRemaining)
          : this.timerSeconds(),
      );
      this.isPaused.set(session.isPaused === true);

      if (session.current !== null && !this.isPaused()) {
        if (
          typeof session.timerEndsAt === 'number' &&
          Number.isFinite(session.timerEndsAt) &&
          session.timerEndsAt > 0
        ) {
          this.timerEndsAt = session.timerEndsAt;
        } else if (session.timerEndsAt === undefined) {
          this.timerEndsAt = Date.now() + this.timerRemaining() * 1000;
        } else {
          this.timerRemaining.set(0);
        }
        this.startTimerFromDeadline();
      }
    } catch (error) {
      this.storageError.set(
        error instanceof SyntaxError || (error instanceof Error && error.message.startsWith('Invalid'))
          ? 'Saved host progress was invalid and will be replaced when you draw a question.'
          : 'Your browser blocked session storage. Questions will not persist after navigation.',
      );
    }
  }

  private save(): void {
    const session: HostSession = {
      asked: Array.from(this.asked()),
      current: this.currentIndex(),
      timerSeconds: this.timerSeconds(),
      timerRemaining: this.timerRemaining(),
      timerEndsAt: this.timerEndsAt,
      isPaused: this.isPaused(),
    };
    try {
      sessionStorage.setItem(HOST_SESSION_KEY, JSON.stringify(session));
      this.storageError.set('');
    } catch {
      this.storageError.set('Your browser blocked session storage. Questions cannot be saved for this session.');
    }
  }

  private hasHostAccess(): boolean {
    try {
      return sessionStorage.getItem(HOST_ACCESS_SESSION_KEY) === 'unlocked';
    } catch {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  private startTimer(seconds = this.timerSeconds()): void {
    this.stopTimer();
    this.timerRemaining.set(seconds);
    this.timerEndsAt = Date.now() + seconds * 1000;
    this.startTimerFromDeadline();
  }

  private startTimerFromDeadline(): void {
    this.stopTimer(false);
    this.updateRemainingTime();
    if (this.timerRemaining() === 0) {
      this.timerEndsAt = null;
      return;
    }

    this.timerInterval = setInterval(() => {
      this.updateRemainingTime();
      if (this.timerRemaining() === 0) {
        this.stopTimer();
      }
    }, 250);
  }

  private updateRemainingTime(): void {
    if (this.timerEndsAt === null) return;
    this.timerRemaining.set(Math.max(0, Math.ceil((this.timerEndsAt - Date.now()) / 1000)));
  }

  private stopTimer(clearDeadline = true): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (clearDeadline) {
      this.timerEndsAt = null;
    }
  }
}

function isValidTimerSeconds(value: unknown): value is number {
  return (
    Number.isInteger(value) &&
    Number(value) >= MIN_QUESTION_SECONDS &&
    Number(value) <= MAX_QUESTION_SECONDS
  );
}
