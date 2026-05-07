# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# CLI tool
npm run cli -- --text "Hello" --color red --size 48 --font bold
node bin/text-to-png.js --text "Hello" --color "#3b82f6" --size 32

# React web app
npm run dev       # Start dev server at http://localhost:5173
npm run build     # Production build to dist/
npm run preview   # Serve production build locally
npm run lint      # ESLint check
```

No test runner is configured — add Vitest before writing tests.

## Architecture

The project has two independent parts: a **Node.js CLI tool** and a **React + Vite web app** (placeholder).

### CLI tool

Entry: `bin/text-to-png.js` → `src/cli.js`

| File | Role |
|---|---|
| `src/cli.js` | `commander` setup; parses flags, calls validate → render → preview → session |
| `src/validate.js` | `resolveFont()`, `parseColor()`, `clampSize()` — throws with clear messages on bad input |
| `src/renderer.js` | Pure function `render({text, color, size, fontPath}) → Buffer`; uses `@napi-rs/canvas` |
| `src/preview.js` | Writes PNG to OS temp dir, opens with `open` (cross-platform) |
| `src/session.js` | `@inquirer/prompts` loop — save / redraw / quit |
| `fonts/` | Bundled Roboto `.ttf` files: `sans.ttf`, `bold.ttf`, `mono.ttf` |

`renderer.js` is intentionally a pure function — it takes options and returns a Buffer with no side effects, making it easy to call again on redraw.

Canvas sizing is auto-fit: text is measured on a scratch canvas first, then the final canvas is sized to `textWidth + 80` × `size * 1.4 + 80` (40px padding per side).

### React web app

Entry: `index.html` → `src/main.jsx` → `src/App.jsx` (currently placeholder boilerplate).

- `src/App.css` — CSS nesting + `prefers-color-scheme` dark mode
- `src/index.css` — global resets and CSS variables

Build tooling: `@vitejs/plugin-react` (Babel). ESLint at `eslint.config.js`.

No TypeScript, no router, no state management library — keep it that way unless required.
