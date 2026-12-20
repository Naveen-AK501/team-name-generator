import { describe, expect, it } from 'vitest';
import { MAX_KEYWORD_LENGTH, titleCaseWord, validateKeyword } from './validation';

describe('validateKeyword', () => {
  it('allows empty strings and whitespace-only values', () => {
    expect(validateKeyword('')).toEqual({ valid: true, sanitized: '', error: null });
    expect(validateKeyword('   ')).toEqual({ valid: true, sanitized: '', error: null });
  });

  it('sanitizes repeated spaces and accepts valid characters', () => {
    expect(validateKeyword("  Red   Panda & Co's  ")).toEqual({
      valid: true,
      sanitized: "Red Panda & Co's",
      error: null,
    });
  });

  it('rejects keywords exceeding maximum length', () => {
    const tooLong = 'A'.repeat(MAX_KEYWORD_LENGTH + 1);
    const result = validateKeyword(tooLong);
    expect(result.valid).toBe(false);
    expect(result.error).toContain(`${MAX_KEYWORD_LENGTH}`);
  });

  it('rejects unsupported symbols', () => {
    const result = validateKeyword('Team<script>');
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });
});

describe('titleCaseWord', () => {
  it('capitalizes each word cleanly', () => {
    expect(titleCaseWord('mumbai rockets')).toBe('Mumbai Rockets');
  });
});
