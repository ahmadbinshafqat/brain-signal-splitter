import type { Transcript } from '../types';

const STORAGE_KEY = 'signal-splitter:last-transcript';

export function saveTranscript(transcript: Transcript): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transcript));
  } catch {
    // Ignore storage errors such as private browsing quota restrictions.
  }
}

export function loadTranscript(): Transcript | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return null;
    return JSON.parse(value) as Transcript;
  } catch {
    return null;
  }
}
