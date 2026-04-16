/**
 * @fileType: command
 * @status: current
 * @updated: 2026-04-05
 * @tags: [cli, research, graph-authoritative]
 * @related: [../research.ts, ../graph/api-client.ts]
 * @priority: high
 * @complexity: low
 * @dependencies: [commander, chalk]
 */

import { Command } from 'commander';
import chalk from 'chalk';
import { researchCommand, researchExamples } from '../research.js';
import { autoPush } from '../../lib/auto-push.js';

/**
 * Research command — open-ended research sessions for structured understanding
 *
 * Usage:
 *   ginko research              Start research session (AI-mediated)
 *   ginko research --list       List existing research documents
 *   ginko research --view       View research details
 *   ginko research list         List existing research documents
 */
export function researchStatusCommand() {
  const research = new Command('research')
    .description('Open-ended research sessions for structured understanding')
    .option('--list', 'List existing research documents')
    .option('--view', 'View research details')
    .option('--no-ai', 'Run interactive mode instead of AI-mediated')
    .option('--examples', 'Show research command examples')
    .addHelpText('after', `
${chalk.gray('Research Sessions:')}
  ${chalk.green('ginko research')}            ${chalk.dim('Start research session via AI conversation')}
  ${chalk.green('ginko research list')}       ${chalk.dim('List existing research documents')}
  ${chalk.green('ginko research --view')}     ${chalk.dim('View research details')}
  ${chalk.green('ginko push research')}       ${chalk.dim('Push research to graph (ADR-077)')}

${chalk.gray('Examples:')}
  ${chalk.green('ginko research')}
  ${chalk.dim('  → AI guides an open-ended research conversation')}
  ${chalk.dim('  → Produces docs/research/RES-NNN-slug.md')}
`)
    .action(async (options) => {
      if (options.examples) {
        console.log(chalk.green('\n🔬 Research Command Examples:\n'));
        researchExamples.forEach((example: string) => {
          console.log(chalk.dim(`  ${example}`));
        });
        console.log('');
        return;
      }

      await researchCommand({
        view: options.view,
        list: options.list,
        noAi: !options.ai,
      });

      // ADR-077: Auto-push after research creation (not --list or --view)
      if (!options.list && !options.view) {
        await autoPush({ entityType: 'research' });
      }
    });

  // Add 'list' subcommand for convenience
  research
    .command('list')
    .description('List all existing research documents')
    .action(async () => {
      await researchCommand({ list: true });
    });

  return research;
}

export { researchExamples } from '../research.js';
export default researchStatusCommand;
