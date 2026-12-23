import { Component, computed, signal } from '@angular/core';
import { CARDS } from './cards';

export const HOST_SESSION_KEY = 'bingo-host-asked-funny';
export const HOST_ACCESS_SESSION_KEY = 'bingo-host-access';
const HOST_ACCESS_KEY = '8464';

interface HostSession {
  readonly asked: readonly number[];
  readonly current: number | null;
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

@Component({
  selector: 'app-host',
  styleUrl: './host.css',
  templateUrl: './host.html',
})
export class Host {
  protected readonly questions = CARDS[0].questions;
  protected readonly accessKey = signal('');
  protected readonly accessError = signal('');
  protected readonly isUnlocked = signal(false);
  protected readonly asked = signal<ReadonlySet<number>>(new Set());
  protected readonly currentIndex = signal<number | null>(null);
  protected readonly isPaused = signal(false);
  protected readonly storageError = signal('');
  protected readonly remaining = computed(() => this.questions.length - this.asked().size);
  protected readonly currentQuestion = computed(() => {
    const index = this.currentIndex();
    return index === null ? '' : this.questions[index];
  });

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
    this.save();
  }

  protected toggleBreak(): void {
    this.isPaused.update((paused) => !paused);
  }

  protected resetSession(): void {
    this.asked.set(new Set());
    this.currentIndex.set(null);
    this.isPaused.set(false);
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
}
