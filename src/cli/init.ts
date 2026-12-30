import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const START = '<!-- quietdark -->';
const END = '<!-- /quietdark -->';

const SECTION = `${START}
## SpaceX Unofficial Design System (quietdark)

Screens in this project are built from \`qd-\` elements (the \`quietdark\` package), whether they show a spacecraft or a water plant.

- These commands need the package in \`node_modules\`, so install the project first. Without it npx looks the name up on npm, and this package isn't there.
- Before a new screen run \`npx quietdark rules\`, and start from \`npx quietdark screen <name>\` when one is close.
- Pick an element with \`npx quietdark components\`, then read \`npx quietdark component <tag>\` before writing it. Attributes take only the values listed there.
- For a command, an alarm or a procedure, read \`npx quietdark pattern <name>\` first. It says which elements go together.
- After every change run \`npx quietdark check <files>\` and fix what it prints.
- Colors are \`var(--qd-color-*)\`. Lengths are \`calc(var(--qd-space-*) * var(--qd-u))\`. Never a hex or a bare px.
- Color means something is happening. A value that is fine is white.
- Anything that changes the real world is a \`<qd-button kind="command">\`, answered by a \`<qd-key action="execute">\`. The button then emits \`execute\`, and your listener does the sending.
${END}`;

/** `--no` runs the copy in the project or none at all. Without it npx fetches whatever npm has under this name, and nobody asked for that. */
const SERVER = { command: 'npx', args: ['--no', 'quietdark', 'mcp'] };
/** What `init` wrote up to 0.2.1. */
const OLD = JSON.stringify({ command: 'npx', args: ['quietdark', 'mcp'] });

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

  const now = config.mcpServers?.quietdark;
  if (!now || JSON.stringify(now) === OLD) {
    config.mcpServers = { ...config.mcpServers, quietdark: SERVER };
    writeFileSync(servers, `${JSON.stringify(config, null, 2)}\n`);
    done.push(`${now ? 'Updated' : 'Added'} the quietdark server in .mcp.json`);
  }
  return done;
};
