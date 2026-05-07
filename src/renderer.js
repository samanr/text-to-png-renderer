import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { basename, extname } from 'path';

const PADDING = 40;
const registeredFonts = new Map();

export async function render({ text, color, size, font }) {
  let fontCSS;

  if (font.path) {
    if (!registeredFonts.has(font.path)) {
      const family = `RenderFont_${basename(font.path, extname(font.path))}`;
      GlobalFonts.registerFromPath(font.path, family);
      registeredFonts.set(font.path, family);
    }
    const family = registeredFonts.get(font.path);
    fontCSS = `${size}px ${family}`;
  } else {
    fontCSS = `${font.weight} ${size}px ${font.family}`;
  }

  const scratch = createCanvas(1, 1);
  const sctx = scratch.getContext('2d');
  sctx.font = fontCSS;
  const metrics = sctx.measureText(text);

  const width = Math.ceil(metrics.width + PADDING * 2);
  const height = Math.ceil(size * 1.4 + PADDING * 2);

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, height);

  ctx.font = fontCSS;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, PADDING, height / 2);

  return canvas.toBuffer('image/png');
}
