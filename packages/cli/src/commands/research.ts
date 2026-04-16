/**
 * @fileType: command
 * @status: current
 * @updated: 2026-04-05
 * @tags: [research, understanding, open-ended]
 * @related: [epic.ts, ../templates/research-template.md]
 * @priority: high
 * @complexity: low
 * @dependencies: [chalk, fs, path]
 */

import chalk from 'chalk';
import * as fs from 'fs/promises';
import * as path from 'path';
import { existsSync } from 'fs';
import { getProjectRoot } from '../utils/helpers.js';

// ============================================================================
// Types
// ============================================================================

interface ResearchOptions {
  view?: boolean;
  list?: boolean;
  noAi?: boolean;
}

// ============================================================================
// Main Command
// ============================================================================

/**
 * Research command - Open-ended research sessions for structured understanding
 * Usage:
 *   ginko research          - Output template for AI-mediated research session
 *   ginko research --list   - List existing research documents
 *   ginko research --view   - View research details
 */
export async function researchCommand(options: ResearchOptions = {}): Promise<void> {
  try {
    let projectRoot: string;
    try { projectRoot = await getProjectRoot(); } catch { projectRoot = process.cwd(); }

    if (options.list) {
      await listResearch(projectRoot);
      return;
    }

    if (options.view) {
      await viewResearch(projectRoot);
      return;
    }

    if (!options.noAi) {
      await outputResearchTemplate();
      return;
    }

    console.log(chalk.yellow('\n⚠️  Interactive research mode not yet implemented'));
    console.log(chalk.dim('   Use AI-mediated mode (default) for now\n'));

  } catch (error: any) {
    console.error(chalk.red(`\n❌ Error: ${error.message}`));
    process.exit(1);
  }
}

// ============================================================================
// Output Research Template (AI-Mediated Mode)
// ============================================================================

async function outputResearchTemplate(): Promise<void> {
  const templatePath = new URL('../templates/research-template.md', import.meta.url);

  try {
    const template = await fs.readFile(templatePath, 'utf-8');
    console.log(template);
  } catch (error: any) {
    console.error(chalk.red(`\n❌ Error reading research template: ${error.message}`));
    console.error(chalk.yellow('Template path:', templatePath.pathname));
    process.exit(1);
  }
}

// ============================================================================
// List Research
// ============================================================================

async function listResearch(projectRoot: string): Promise<void> {
  const researchDir = path.join(projectRoot, 'docs', 'research');

  if (!existsSync(researchDir)) {
    console.log(chalk.yellow('\n🔬 No research found'));
    console.log(chalk.dim('   Run `ginko research` to start a research session\n'));
    return;
  }

  try {
    const files = await fs.readdir(researchDir);
    const researchFiles = files.filter(f =>
      f.startsWith('RES-') &&
      f.endsWith('.md') &&
      /^RES-\d{3}/.test(f)
    );

    if (researchFiles.length === 0) {
      console.log(chalk.yellow('\n🔬 No research found'));
      console.log(chalk.dim('   Run `ginko research` to start a research session\n'));
      return;
    }

    console.log(chalk.green('\n🔬 Research:\n'));

    for (const file of researchFiles) {
      const content = await fs.readFile(path.join(researchDir, file), 'utf-8');
      const titleMatch = content.match(/^# (RES-\d+): (.+)$/m);
      const statusMatch = content.match(/status: (\w+)/);
      const openQuestions = (content.match(/- \[ \]/g) || []).length;

      const researchId = titleMatch?.[1] || file.replace('.md', '');
      const title = titleMatch?.[2] || 'Untitled';
      const status = statusMatch?.[1] || 'open';

      const statusIcon = status === 'open' ? chalk.green('●') :
                         status === 'closed' ? chalk.blue('✓') :
                         chalk.dim('○');

      console.log(`  ${statusIcon} ${chalk.bold(researchId)}: ${title}`);
      console.log(chalk.dim(`     Status: ${status}${openQuestions > 0 ? ` | ${openQuestions} open questions` : ''}`));
      console.log('');
    }

  } catch (error: any) {
    console.error(chalk.red(`\n❌ Error listing research: ${error.message}`));
  }
}

// ============================================================================
// View Research Details
// ============================================================================

async function viewResearch(projectRoot: string): Promise<void> {
  const researchDir = path.join(projectRoot, 'docs', 'research');

  if (!existsSync(researchDir)) {
    console.log(chalk.yellow('\n🔬 No research found'));
    console.log(chalk.dim('   Run `ginko research` to start a research session\n'));
    return;
  }

  try {
    const files = await fs.readdir(researchDir);
    const researchFiles = files.filter(f =>
      f.startsWith('RES-') &&
      f.endsWith('.md') &&
      /^RES-\d{3}/.test(f)
    );

    if (researchFiles.length === 0) {
      console.log(chalk.yellow('\n🔬 No research found'));
      console.log(chalk.dim('   Run `ginko research` to start a research session\n'));
      return;
    }

    for (const file of researchFiles) {
      const content = await fs.readFile(path.join(researchDir, file), 'utf-8');

      const titleMatch = content.match(/^# (RES-\d+): (.+)$/m);
      const statusMatch = content.match(/status: (\w+)/);
      const contextMatch = content.match(/## Context\n\n([\s\S]+?)(?=\n\n##|\n##|$)/);
      const findingsMatch = content.match(/## Findings\n\n([\s\S]+?)(?=\n\n##|\n##|$)/);
      const openQuestionsMatch = content.match(/## Open Questions\n\n([\s\S]+?)(?=\n\n##|\n##|$)/);

      const researchId = titleMatch?.[1] || file.replace('.md', '');
      const title = titleMatch?.[2] || 'Untitled';
      const status = statusMatch?.[1] || 'open';
      const context = contextMatch?.[1]?.trim() || 'No context captured';

      console.log(chalk.green('\n╔════════════════════════════════════════════════════╗'));
      console.log(chalk.green(`║  ${researchId}: ${title.substring(0, 40).padEnd(40)}  ║`));
      console.log(chalk.green('╚════════════════════════════════════════════════════╝\n'));

      console.log(chalk.bold('Status:'), status === 'open' ? chalk.green('open') : chalk.blue('closed'));
      console.log('');

      console.log(chalk.bold('Context:'));
      console.log(chalk.dim(`  ${context.split('\n')[0]}\n`));

      if (findingsMatch) {
        const findings = findingsMatch[1].split('\n').filter(l => l.match(/^\d+\./));
        console.log(chalk.bold(`Findings: ${findings.length}`));
        findings.forEach(f => {
          console.log(chalk.dim(`  ${f.trim()}`));
        });
        console.log('');
      }

      if (openQuestionsMatch) {
        const questions = openQuestionsMatch[1].split('\n').filter(l => l.trim().startsWith('-'));
        const open = questions.filter(q => q.includes('[ ]')).length;
        const resolved = questions.filter(q => q.includes('[x]')).length;
        console.log(chalk.bold(`Open Questions: ${open} open, ${resolved} resolved`));
        console.log('');
      }

      console.log(chalk.dim(`📄 File: docs/research/${file}\n`));
    }

  } catch (error: any) {
    console.error(chalk.red(`\n❌ Error viewing research: ${error.message}`));
  }
}

// ============================================================================
// Export Examples
// ============================================================================

export const researchExamples = [
  'ginko research          # Start research session via AI conversation',
  'ginko research --list   # List existing research documents',
  'ginko research --view   # View research details',
  'ginko push research     # Push research to graph (ADR-077)',
];
