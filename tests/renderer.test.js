import { describe, it, expect } from 'vitest';
import { render } from '../src/renderer.js';
import { resolveFont, parseColor, clampSize } from '../src/validate.js';

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngDimensions(buf) {
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

const defaults = {
  text: 'Hello',
  color: parseColor('black'),
  size: clampSize('32'),
  font: resolveFont('sans'),
};

describe('render', () => {
  it('returns a Buffer', async () => {
    const buf = await render(defaults);
    expect(Buffer.isBuffer(buf)).toBe(true);
  });

  it('output starts with PNG magic bytes', async () => {
    const buf = await render(defaults);
    expect(buf.slice(0, 8)).toEqual(PNG_MAGIC);
  });

  it('canvas height equals Math.ceil(size * 1.4 + 80)', async () => {
    const size = 48;
    const buf = await render({ ...defaults, size });
    const { height } = pngDimensions(buf);
    expect(height).toBe(Math.ceil(size * 1.4 + 80));
  });

  it('canvas width is greater than the 80px padding alone', async () => {
    const buf = await render(defaults);
    const { width } = pngDimensions(buf);
    expect(width).toBeGreaterThan(80);
  });

  it('longer text produces a wider canvas than shorter text', async () => {
    const narrow = await render({ ...defaults, text: 'Hi' });
    const wide = await render({ ...defaults, text: 'Hello World' });
    expect(pngDimensions(wide).width).toBeGreaterThan(pngDimensions(narrow).width);
  });

  it('monospace font produces different output than sans-serif', async () => {
    const sansBuf = await render({ ...defaults, font: resolveFont('sans') });
    const monoBuf = await render({ ...defaults, font: resolveFont('mono') });
    expect(sansBuf.equals(monoBuf)).toBe(false);
  });

  it('different colors produce different output buffers', async () => {
    const red = await render({ ...defaults, color: parseColor('red') });
    const blue = await render({ ...defaults, color: parseColor('blue') });
    expect(red.equals(blue)).toBe(false);
  });

  it('different text produces different output buffers', async () => {
    const a = await render({ ...defaults, text: 'Hello' });
    const b = await render({ ...defaults, text: 'World' });
    expect(a.equals(b)).toBe(false);
  });

  it('custom font file produces output', async () => {
    const buf = await render({
      ...defaults,
      font: resolveFont('./fonts/SupermercadoOne-Regular.ttf'),
    });
    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(buf.slice(0, 8)).toEqual(PNG_MAGIC);
  });
});
