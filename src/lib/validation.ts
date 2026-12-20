import type { ValidationResult } from '../types/generator';

export const MAX_KEYWORD_LENGTH = 24;
const ALLOWED_KEYWORD_PATTERN = /^[a-zA-Z0-9\s\-+&'.]*$/;

export function validateKeyword(raw: string): ValidationResult {
  const trimmed = raw.replace(/\s+/g, ' ').trim();

  if (trimmed.length === 0) {
    return { valid: true, sanitized: '', error: null };
  }

  if (trimmed.length > MAX_KEYWORD_LENGTH) {
    return {
      valid: false,
      sanitized: trimmed,
      error: `Keep your keyword under ${MAX_KEYWORD_LENGTH} characters (currently ${trimmed.length}).`,
    };
  }

  if (!ALLOWED_KEYWORD_PATTERN.test(trimmed)) {
    return {
      valid: false,
      sanitized: trimmed,
      error: 'Use letters, numbers, spaces, or simple symbols (- + & \').',
    };
  }

  return { valid: true, sanitized: trimmed, error: null };
}

export function titleCaseWord(input: string): string {
  return input
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
