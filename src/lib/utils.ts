import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getVitaImage(
  score: number | null,
  hasStack: boolean
): string {
  const base = '/assets/illustrations/'

  // First-time / empty-state users (no stack)
  if (!hasStack) {
    return base + 'vita-hello.png'
  }

  // Score-based logic for users with stack
  if (score === null || score === undefined) {
    return base + 'vita-okay.png'
  }

  if (score >= 90) return base + 'vita-aplus.png'
  if (score >= 70) return base + 'vita-good.png'
  if (score >= 60) return base + 'vita-okay.png'

  return base + 'vita-bad.png'
}

export function formatTiming(timing: string): string {
  const map: Record<string, string> = {
    'AM': 'Morning',
    'PM': 'Evening',
    'both': 'Morning & Evening',
    'with_food': 'With Food',
    'empty_stomach': 'Empty Stomach',
    'before_bed': 'Before Bed'
  }
  return map[timing] || timing
}

export async function withTimeout<T>(promise: Promise<T>, timeoutMs: number = 10000): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Connection Lost. Please check your internet connection and try again."));
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    return result;
  } finally {
    clearTimeout(timeoutId);
  }
}
