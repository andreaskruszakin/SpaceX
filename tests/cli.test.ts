import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const bin = fileURLToPath(new URL('../dist/cli/index.js', import.meta.url));
let folder = '';
beforeEach(() => void (folder = mkdtempSync(join(tmpdir(), 'quietdark-'))));
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const run = (...args: string[]) => {
  const { stdout, stderr, status } = spawnSync(process.execPath, [bin, ...args], { cwd: folder, encoding: 'utf8' });
  return { out: stdout, err: stderr, status };
};

describe('the commands', () => {
  it('prints a page for a tag and for the name of a page', () => {
    expect(run('component', 'qd-gauge').out).toContain('caution-high');
    expect(run('component', 'gauge').out).toBe(run('component', 'qd-gauge').out);
  });
  it('prints a finished screen as a whole page', () => expect(run('screen', 'orbit').out).toMatch(/^<!doctype html>[\s\S]*<qd-display/i));
  it.each([['component', 'card'], ['screen', 'constructor'], ['rules', 'toString'], ['tokens', 'colour'], ['launch']])('%s %s fails with a sentence', (...args) => {
    const { status, err } = run(...args.filter(Boolean));
    expect(status).toBe(1);
    expect(err).toMatch(/^No (element|screen|topic|category|command) called/);
  });
  it('checks a folder and fails when it finds something', () => {
    writeFileSync(join(folder, 'a.html'), '<qd-button kind="danger">Go</qd-button>');
    writeFileSync(join(folder, 'notes.txt'), '<qd-card>');
    const { status, out, err } = run('check', '.');
    expect([status, out.split('\n')[0]]).toEqual([1, expect.stringContaining('a.html:1:12')]);
    expect(err).toContain('1 problem in 1 file');
  });
  it('says so when the file is not there', () => expect(run('check', 'gone.html').err).toContain('gone.html'));
});

describe('init', () => {
  it('writes both files once and changes nothing the second time', () => {
    writeFileSync(join(folder, 'AGENTS.md'), '# Ours\n\nKeep this.\n');
    expect(run('init').out).toContain('Updated AGENTS.md');
    const first = readFileSync(join(folder, 'AGENTS.md'), 'utf8');
    expect(first).toMatch(/^# Ours\n\nKeep this\.\n\n<!-- quietdark -->/);
    expect(run('init').out).toContain('Nothing to do');
    expect(readFileSync(join(folder, 'AGENTS.md'), 'utf8')).toBe(first);
  });
  it('keeps the servers that are there', () => {
    writeFileSync(join(folder, '.mcp.json'), '{"mcpServers":{"other":{"command":"x"}}}');
    run('init');
    expect(Object.keys(JSON.parse(readFileSync(join(folder, '.mcp.json'), 'utf8')).mcpServers)).toEqual(['other', 'quietdark']);
  });
  it('touches nothing when .mcp.json has a mistake in it', () => {
    writeFileSync(join(folder, '.mcp.json'), '{ // mine\n}');
    const { status, err } = run('init');
    expect([status, err]).toEqual([1, expect.stringContaining('not valid JSON')]);
    expect(readFileSync(join(folder, '.mcp.json'), 'utf8')).toBe('{ // mine\n}');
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
        if (lines.length === 5) resolve();
      });
    });
    const send = (message: object | string) => server.stdin.write(`${typeof message === 'string' ? message : JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
    send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } });
    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list' });
    send('not json');
    send({ id: 3, method: 'tools/call', params: { name: 'check', arguments: { code: '<qd-button kind="danger">Go</qd-button>' } } });
    send({ id: 4, method: 'tools/call', params: { name: 'component', arguments: { name: 'qd-card' } } });
    await done;
    server.stdin.end();
    const [hello, list, bad, checked, missing] = lines.map((line) => JSON.parse(line));
    expect(hello.result.serverInfo.name).toBe('quietdark');
    expect(list.result.tools.map((tool: { name: string }) => tool.name)).toEqual(['rules', 'components', 'component', 'screen', 'tokens', 'check']);
    expect(bad.error.code).toBe(-32700);
    expect(checked.result.content[0].text).toContain("doesn't exist on <qd-button>");
    expect(missing.result.isError).toBe(true);
  });
});
