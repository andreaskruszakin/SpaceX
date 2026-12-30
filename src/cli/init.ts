import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const START = '<!-- spacex-unofficial-design-system -->';
const END = '<!-- /spacex-unofficial-design-system -->';

const SECTION = `${START}
## SpaceX Unofficial Design System

Screens in this project are built from \`spx-\` elements (the \`spacex-unofficial-design-system\` package), whether they show a spacecraft or a water plant.

- These commands need the package in \`node_modules\`, so install the project first. Without it npx downloads the newest version, which may not be the one this project uses.
- Before a new screen run \`npx spacex-unofficial-design-system rules\`, and start from \`npx spacex-unofficial-design-system screen <name>\` when one is close.
- Pick an element with \`npx spacex-unofficial-design-system components\`, then read \`npx spacex-unofficial-design-system component <tag>\` before writing it. Attributes take only the values listed there.
- For a command, an alarm or a procedure, read \`npx spacex-unofficial-design-system pattern <name>\` first. It says which elements go together.
- After every change run \`npx spacex-unofficial-design-system check <files>\` and fix what it prints.
- Colors are \`var(--spx-color-*)\`. Lengths are \`calc(var(--spx-space-*) * var(--spx-u))\`. Never a hex or a bare px.
- Color means something is happening. A value that is fine is white.
- Anything that changes the real world is a \`<spx-button kind="command">\`, answered by a \`<spx-key action="execute">\`. The button then emits \`execute\`, and your listener does the sending.
${END}`;

/** `--no` runs the copy in the project or none at all. Without it npx fetches whatever npm has under this name, and nobody asked for that. */
const SERVER = { command: 'npx', args: ['--no', 'spacex-unofficial-design-system', 'mcp'] };

/** The servers file, or a sentence about why it can't be read. Nothing is written over a file that has a mistake in it. */
const readServers = (file: string): { mcpServers?: Record<string, unknown> } => {
  if (!existsSync(file)) return {};
  try {
    const config: unknown = JSON.parse(readFileSync(file, 'utf8'));
    if (config && typeof config === 'object' && !Array.isArray(config)) return config;
  } catch {
    // Said below, in the same words.
  }
  throw new Error('.mcp.json is not a valid JSON object, so nothing was changed. Fix it and run init again.');
};

/** Tells the agents in a project about the package: a section in AGENTS.md and a server in .mcp.json. Safe to run twice. */
export const init = (folder: string): string[] => {
  const done: string[] = [];
  const servers = join(folder, '.mcp.json');
  const config = readServers(servers);
  const guide = join(folder, 'AGENTS.md');
  const before = existsSync(guide) ? readFileSync(guide, 'utf8') : '';
  const from = before.indexOf(START);
  const to = before.indexOf(END, from);
  // Without the second marker nobody can tell where our section stops and yours goes on.
  if (from >= 0 && to < 0) throw new Error(`AGENTS.md has ${START} and no ${END} after it, so nothing was changed. Put it back where our section ends, or delete the section, and run init again.`);
  const after = from >= 0 ? before.slice(0, from) + SECTION + before.slice(to + END.length) : `${before.trimEnd()}${before.trim() ? '\n\n' : ''}${SECTION}\n`;
  if (after !== before) {
    writeFileSync(guide, after);
    done.push(`${before ? 'Updated' : 'Made'} AGENTS.md`);
  }

  if (!config.mcpServers?.['spacex-unofficial-design-system']) {
    config.mcpServers = { ...config.mcpServers, 'spacex-unofficial-design-system': SERVER };
    writeFileSync(servers, `${JSON.stringify(config, null, 2)}\n`);
    done.push(`Added the spacex-unofficial-design-system server in .mcp.json`);
  }
  return done;
};
