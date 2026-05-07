import { Command } from 'commander';
import { select } from '@inquirer/prompts';
import chalk from 'chalk';
import { resolveFont, parseColor, clampSize } from './validate.js';
import { render } from './renderer.js';
import { writePreview, openPreview } from './preview.js';
import { startSession, promptAllParams } from './session.js';

const program = new Command();

program
  .name('text-to-png')
  .description('Render text to a PNG image with custom color, size, and font.')
  .option('-t, --text <text>', 'Text to render (omit to enter interactively)')
  .option('-c, --color <color>', 'Text color — hex (#ff0000) or named (red, cornflowerblue)', 'black')
  .option('-s, --size <px>', 'Font size in pixels (8–500)', '32')
  .option('-f, --font <font>', 'Font preset (sans, bold, mono) or path to a .ttf/.otf file', 'sans')
  .action(async (opts) => {
    let params;

    if (!opts.text) {
      console.log(chalk.cyan('Welcome to text-to-png! Enter your options below.\n'));
      params = await promptAllParams({ color: opts.color, size: opts.size, font: opts.font });
    } else {
      params = { text: opts.text, color: opts.color, size: opts.size, font: opts.font };
    }

    while (true) {
      try {
        const color = parseColor(params.color);
        const size = clampSize(params.size);
        const fontPath = resolveFont(params.font);

        console.log(chalk.cyan('Rendering...'));
        const buffer = await render({ text: params.text, color, size, font: fontPath });

        writePreview(buffer);
        await openPreview();
        console.log(chalk.green('✓ Preview opened in system viewer.'));

        await startSession({ buffer, params });
        break;
      } catch (err) {
        console.error(chalk.red(`\nError: ${err.message}`));
        const recovery = await select({
          message: 'What would you like to do?',
          choices: [
            { name: 'restart — enter parameters again', value: 'restart' },
            { name: 'quit    — exit the tool', value: 'quit' },
          ],
        });
        if (recovery === 'quit') {
          console.log(chalk.gray('Goodbye.'));
          process.exit(0);
        }
        params = await promptAllParams(params);
      }
    }
  });

program.parse();
