import { select, input } from '@inquirer/prompts';
import { writeFileSync } from 'fs';
import chalk from 'chalk';
import { render } from './renderer.js';
import { writePreview, openPreview, cleanupPreview } from './preview.js';
import { resolveFont, parseColor, clampSize } from './validate.js';

const RESTART_OR_QUIT = [
  { name: 'restart — enter parameters again', value: 'restart' },
  { name: 'quit    — exit the tool', value: 'quit' },
];

function printRenderSummary(params) {
  console.log(chalk.gray(`  "${params.text}" · ${params.size}px · ${params.font} · ${params.color}`));
  console.log(chalk.gray('  (review the preview in your image viewer, then choose below)\n'));
}

export async function promptAllParams(defaults = {}) {
  const text = await input({ message: 'Text:', default: defaults.text });
  const color = await input({ message: 'Color (hex or named):', default: defaults.color || 'black' });
  const size = await input({ message: 'Size (px):', default: String(defaults.size ?? '32') });
  const font = await input({ message: 'Font (sans/bold/mono or .ttf path):', default: defaults.font || 'sans' });
  return { text, color, size, font };
}

export async function startSession({ buffer, params }) {
  let currentBuffer = buffer;
  let currentParams = { ...params };
  let previousBuffer = null;
  let previousParams = null;

  printRenderSummary(currentParams);

  while (true) {
    const choices = [
      { name: 'save         — save the PNG to a file', value: 'save' },
      { name: 'save & quit  — save the PNG and exit', value: 'save-and-quit' },
      { name: 'redraw       — change an option and regenerate', value: 'redraw' },
      ...(previousBuffer ? [{ name: 'undo         — restore the previous render', value: 'undo' }] : []),
      { name: 'quit         — exit without saving', value: 'quit' },
    ];

    const action = await select({ message: 'What would you like to do?', choices });

    if (action === 'save' || action === 'save-and-quit') {
      const filename = await input({ message: 'Save as:', default: 'output.png' });
      const savePath = filename.endsWith('.png') ? filename : `${filename}.png`;
      if (!filename.endsWith('.png')) {
        console.log(chalk.gray('  (.png extension added)'));
      }
      writeFileSync(savePath, currentBuffer);
      console.log(chalk.green(`✓ Saved to ./${savePath}`));
      if (action === 'save-and-quit') {
        cleanupPreview();
        console.log(chalk.gray('Goodbye. Temp preview file deleted.'));
        process.exit(0);
      }

    } else if (action === 'redraw') {
      let done = false;
      while (!done) {
        const field = await select({
          message: 'Which option to change?',
          choices: [
            { name: 'text', value: 'text' },
            { name: 'color', value: 'color' },
            { name: 'size', value: 'size' },
            { name: 'font', value: 'font' },
            { name: 'all fields', value: 'all' },
          ],
        });

        let newText = currentParams.text;
        let newColorRaw = currentParams.color;
        let newSizeRaw = String(currentParams.size);
        let newFontRaw = currentParams.font;

        if (field === 'all' || field === 'text') {
          newText = await input({ message: 'Text:', default: currentParams.text });
        }
        if (field === 'all' || field === 'color') {
          newColorRaw = await input({ message: 'Color (hex or named):', default: currentParams.color });
        }
        if (field === 'all' || field === 'size') {
          newSizeRaw = await input({ message: 'Size (px):', default: String(currentParams.size) });
        }
        if (field === 'all' || field === 'font') {
          newFontRaw = await input({ message: 'Font (sans/bold/mono or .ttf path):', default: currentParams.font });
        }

        try {
          const color = parseColor(newColorRaw);
          const size = clampSize(newSizeRaw);
          const fontPath = resolveFont(newFontRaw);

          previousBuffer = currentBuffer;
          previousParams = { ...currentParams };

          console.log(chalk.cyan('Rendering...'));
          currentBuffer = await render({ text: newText, color, size, font: fontPath });
          currentParams = { text: newText, color: newColorRaw, size: newSizeRaw, font: newFontRaw };

          writePreview(currentBuffer);
          await openPreview();
          console.log(chalk.green('✓ Preview updated in system viewer.'));
          printRenderSummary(currentParams);
          done = true;
        } catch (err) {
          console.error(chalk.red(`\nError: ${err.message}`));
          const recovery = await select({ message: 'What would you like to do?', choices: RESTART_OR_QUIT });
          if (recovery === 'quit') {
            cleanupPreview();
            console.log(chalk.gray('Goodbye. Temp preview file deleted.'));
            process.exit(0);
          }
          // restart: while (!done) re-prompts field selection
        }
      }

    } else if (action === 'undo') {
      currentBuffer = previousBuffer;
      currentParams = { ...previousParams };
      previousBuffer = null;
      previousParams = null;

      writePreview(currentBuffer);
      await openPreview();
      console.log(chalk.green('✓ Restored previous render.'));
      printRenderSummary(currentParams);

    } else if (action === 'quit') {
      cleanupPreview();
      console.log(chalk.gray('Goodbye. Temp preview file deleted.'));
      process.exit(0);
    }
  }
}
