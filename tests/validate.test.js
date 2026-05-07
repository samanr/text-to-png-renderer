import { describe, it, expect } from 'vitest';
import { parseColor, clampSize, resolveFont } from '../src/validate.js';

describe('parseColor', () => {
  it('parses a CSS named color', () => {
    expect(parseColor('red')).toBe('rgb(255, 0, 0)');
  });

  it('parses a hex color', () => {
    expect(parseColor('#3b82f6')).toBe('rgb(59, 130, 246)');
  });

  it('parses a multi-word named color', () => {
    expect(parseColor('cornflowerblue')).toBe('rgb(100, 149, 237)');
  });

  it('parses shorthand hex', () => {
    expect(parseColor('#fff')).toBe('rgb(255, 255, 255)');
  });

  it('throws on an unrecognised color', () => {
    expect(() => parseColor('notacolor')).toThrow('Invalid color');
  });

  it('throws with a hint in the message', () => {
    expect(() => parseColor('???')).toThrow(/hex/i);
  });
});

describe('clampSize', () => {
  it('accepts the minimum (8)', () => {
    expect(clampSize('8')).toBe(8);
  });

  it('accepts the maximum (500)', () => {
    expect(clampSize('500')).toBe(500);
  });

  it('accepts a mid-range value', () => {
    expect(clampSize('48')).toBe(48);
  });

  it('throws below the minimum (7)', () => {
    expect(() => clampSize('7')).toThrow('Invalid size');
  });

  it('throws above the maximum (501)', () => {
    expect(() => clampSize('501')).toThrow('Invalid size');
  });

  it('throws on a non-integer string', () => {
    expect(() => clampSize('abc')).toThrow('Invalid size');
  });

  it('throws on an empty string', () => {
    expect(() => clampSize('')).toThrow('Invalid size');
  });
});

describe('resolveFont', () => {
  it('"sans" preset resolves to sans-serif family', () => {
    expect(resolveFont('sans')).toMatchObject({ family: 'sans-serif', weight: 'normal', path: null });
  });

  it('"bold" preset resolves to sans-serif with bold weight', () => {
    expect(resolveFont('bold')).toMatchObject({ family: 'sans-serif', weight: 'bold', path: null });
  });

  it('"mono" preset resolves to monospace family', () => {
    expect(resolveFont('mono')).toMatchObject({ family: 'monospace', weight: 'normal', path: null });
  });

  it('accepts an explicit path to an existing font file', () => {
    const result = resolveFont('./fonts/SupermercadoOne-Regular.ttf');
    expect(result).toMatchObject({ path: './fonts/SupermercadoOne-Regular.ttf' });
  });

  it('throws with a helpful message for a missing file', () => {
    expect(() => resolveFont('./nonexistent.ttf')).toThrow('Font file not found');
  });

  it('throws for an unknown preset name', () => {
    expect(() => resolveFont('fantasy')).toThrow('Font file not found');
  });
});
