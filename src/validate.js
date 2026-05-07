import { existsSync } from 'fs';
import Color from 'color';

const FONT_PRESETS = {
  sans: { family: 'sans-serif', weight: 'normal', path: null },
  bold: { family: 'sans-serif', weight: 'bold',   path: null },
  mono: { family: 'monospace',  weight: 'normal', path: null },
};

export function resolveFont(input) {
  if (FONT_PRESETS[input]) return FONT_PRESETS[input];
  if (!existsSync(input)) {
    throw new Error(`Font file not found: "${input}". Use a preset (sans, bold, mono) or a valid .ttf/.otf path.`);
  }
  return { family: null, weight: 'normal', path: input };
}

export function parseColor(input) {
  try {
    return Color(input).rgb().string();
  } catch {
    throw new Error(`Invalid color: "${input}". Use a CSS named color (e.g. red) or hex (e.g. #ff0000).`);
  }
}

export function clampSize(input) {
  const n = parseInt(input, 10);
  if (isNaN(n) || n < 8 || n > 500) {
    throw new Error(`Invalid size: "${input}". Must be an integer between 8 and 500.`);
  }
  return n;
}
