import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const bin = fileURLToPath(new URL('../dist/cli/index.js', import.meta.url));
let folder = '';
beforeEach(() => void (folder = mkdtempSync(join(tmpdir(), 'spacex-unofficial-design-system-'))));
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const run = (...args: string[]) => {
  const { stdout, stderr, status } = spawnSync(process.execPath, [bin, ...args], { cwd: folder, encoding: 'utf8' });
  return { out: stdout, err: stderr, status };
};

describe('the commands', () => {
  it('prints a page for a tag and for the name of a page', () => {
    expect(run('component', 'spx-gauge').out).toContain('caution-high');
    expect(run('component', 'gauge').out).toBe(run('component', 'spx-gauge').out);
  });
  it('lists the patterns, and prints one whole', () => {
    expect(run('pattern').out).toMatch(/^- space: Design for space\. .+\n- command: Send a command\. One press arms/);
    expect(run('pattern', 'alerts').out).toMatch(/^# .+\n\n[\s\S]*```html/);
  });
  it('prints a finished screen as a whole page', () => expect(run('screen', 'orbit').out).toMatch(/^<!doctype html>[\s\S]*<spx-display/i));
  it('links that page to the stylesheet and the script in node_modules', () => {
    const links = [...run('screen', 'orbit').out.matchAll(/(?:href|src)="([^"#]+\.(?:css|js))"/g)].map((match) => match[1]!);
    expect(links).toEqual(['css', 'js'].map((kind) => `node_modules/spacex-unofficial-design-system/dist/spacex.${kind}`));
    for (const link of links) expect(existsSync(new URL(link.replace('node_modules/spacex-unofficial-design-system', '..'), import.meta.url)), link).toBe(true);
  });
  it.each([['component', 'card'], ['screen', 'constructor'], ['rules', 'toString'], ['pattern', 'alarm'], ['tokens', 'colour'], ['launch']])('%s %s fails with a sentence', (...args) => {
    const { status, err } = run(...args.filter(Boolean));
    expect(status).toBe(1);
    expect(err).toMatch(/^No (element|screen|topic|pattern|category|command) called/);
  });
  it('checks a folder and fails when it finds something', () => {
    writeFileSync(join(folder, 'a.html'), '<spx-button kind="danger">Go</spx-button>');
    writeFileSync(join(folder, 'notes.txt'), '<spx-card>');
    const { status, out, err } = run('check', '.');
    expect([status, out.split('\n')[0]]).toEqual([1, expect.stringContaining('a.html:1:13')]);
    expect(err).toContain('1 problem in 1 file');
  });
  it('says so when the file is not there', () => expect(run('check', 'gone.html').err).toBe('There is no file or folder called gone.html.\n'));
  it.each([['check', '--help'], ['screen', '-h'], ['--help'], ['help'], []])('%s %s prints the help', (...args) => {
    const { out, status } = run(...args);
    expect([status, out.split('\n')[0]]).toEqual([0, 'spacex-unofficial-design-system <command>']);
  });
  it('prints a screen with a command on it together with the keys that send it', () => {
    for (const name of ['docking', 'procedure', 'propulsion', 'forward-view', 'cockpit', 'console']) expect(run('screen', name).out.match(/action="execute"/g), name).not.toBeNull();
    expect(run('screen', 'orbit').out).not.toContain('action="execute"');
  });
});

describe('init', () => {
  it('writes both files once and changes nothing the second time', () => {
    writeFileSync(join(folder, 'AGENTS.md'), '# Ours\n\nKeep this.\n');
    expect(run('init').out).toContain('Updated AGENTS.md');
    const first = readFileSync(join(folder, 'AGENTS.md'), 'utf8');
    expect(first).toMatch(/^# Ours\n\nKeep this\.\n\n<!-- spacex-unofficial-design-system -->/);
    expect(run('init').out).toContain('Nothing to do');
    expect(readFileSync(join(folder, 'AGENTS.md'), 'utf8')).toBe(first);
  });
  it('keeps the servers that are there', () => {
    writeFileSync(join(folder, '.mcp.json'), '{"mcpServers":{"other":{"command":"x"}}}');
    run('init');
    expect(Object.keys(JSON.parse(readFileSync(join(folder, '.mcp.json'), 'utf8')).mcpServers)).toEqual(['other', 'spacex-unofficial-design-system']);
  });
  it('never lets npx download a package by this name', () => {
    const read = () => JSON.parse(readFileSync(join(folder, '.mcp.json'), 'utf8')).mcpServers['spacex-unofficial-design-system'];
    run('init');
    expect(read()).toEqual({ command: 'npx', args: ['--no', 'spacex-unofficial-design-system', 'mcp'] });
    // What somebody changed by hand is left alone.
    writeFileSync(join(folder, '.mcp.json'), JSON.stringify({ mcpServers: { 'spacex-unofficial-design-system': { command: 'mine' } } }));
    run('init');
    expect(read()).toEqual({ command: 'mine' });
  });
  it.each(['{ // mine\n}', 'null', '[]'])('touches nothing when .mcp.json holds %s', (text) => {
    writeFileSync(join(folder, '.mcp.json'), text);
    const { status, err } = run('init');
    expect([status, err]).toEqual([1, expect.stringContaining('not a valid JSON object')]);
    expect(readFileSync(join(folder, '.mcp.json'), 'utf8')).toBe(text);
  });
  it('touches nothing when it can no longer see where its section ends', () => {
    const text = '# Ours\n\n<!-- spacex-unofficial-design-system -->\nOld words.\n\n## Deploys\n\nAsk first.\n';
    writeFileSync(join(folder, 'AGENTS.md'), text);
    const { status, err } = run('init');
    expect([status, err]).toEqual([1, expect.stringContaining('nothing was changed')]);
    expect(readFileSync(join(folder, 'AGENTS.md'), 'utf8')).toBe(text);
  });
});

describe('the MCP server', () => {
  it('answers in order, reports a bad line and stays up', async () => {
    const server = spawn(process.execPath, [bin, 'mcp'], { cwd: folder });
    const lines: string[] = [];
    const done = new Promise<void>((resolve) => {
      let text = '';
      server.stdout.on('data', (chunk) => {
        text += chunk;
        lines.splice(0, lines.length, ...text.split('\n').filter(Boolean));
        if (lines.length === 9) resolve();
      });
    });
    const send = (message: object | string) => server.stdin.write(`${typeof message === 'string' ? message : JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
    send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } });
    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list' });
    send('not json');
    send('null');
    send('[{"jsonrpc":"2.0","id":9,"method":"ping"}]');
    send('7');
    send({ id: 3, method: 'tools/call', params: { name: 'check', arguments: { code: '<spx-button kind="danger">Go</spx-button>' } } });
    send({ id: 4, method: 'tools/call', params: { name: 'component', arguments: { name: 'spx-card' } } });
    send({ id: 5, method: 'tools/call', params: { name: 'tokens', arguments: { category: 'colour' } } });
    await done;
    server.stdin.end();
    const [hello, list, bad, nothing, batch, number, checked, missing, category] = lines.map((line) => JSON.parse(line));
    expect(hello.result.serverInfo.name).toBe('spacex-unofficial-design-system');
    expect(list.result.tools.map((tool: { name: string }) => tool.name)).toEqual(['rules', 'components', 'component', 'pattern', 'screen', 'tokens', 'check']);
    expect(bad.error.code).toBe(-32700);
    expect(checked.result.content[0].text).toContain("doesn't exist on <spx-button>");
    expect([nothing, batch, number].map((answer) => answer.error.code)).toEqual([-32600, -32600, -32600]);
    expect(missing.result.isError).toBe(true);
    expect(category.result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('They are color, font') }] });
  });
});
