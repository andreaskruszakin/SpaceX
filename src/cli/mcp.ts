import { createInterface } from 'node:readline';
import { check } from './check.ts';
import { findPage, listText, pageText, patternsText, tokensText } from './docs.ts';
import { type Meta, readScreen } from './meta.ts';

interface Request {
  id?: number | string;
  method: string;
  params?: { protocolVersion?: string; name?: string; arguments?: Record<string, string> };
}

const text = (description: string) => ({ type: 'string', description });

/** The tools an agent gets. The site lists them from here too. */
export const tools = (meta: Meta) => [
  {
    name: 'rules',
    description: 'How to design with spacex-unofficial-design-system, the SpaceX Unofficial Design System: which element to pick, what each color means, sizes, layout, commands and words. Read the overview before the first screen, then the topic you need.',
    inputSchema: { type: 'object', properties: { topic: { ...text('Leave it off for the overview.'), enum: Object.keys(meta.rules) } } },
  },
  { name: 'components', description: 'Lists every spacex-unofficial-design-system element with what it is for. Start here to pick one.', inputSchema: { type: 'object', properties: {} } },
  {
    name: 'component',
    description: 'The full page for one element: when to use it and what to use otherwise, examples that work, right and wrong pairs, and every attribute, slot and event. Read it before writing the tag.',
    inputSchema: { type: 'object', properties: { name: text('A tag such as spx-button, or a page such as button.') }, required: ['name'] },
  },
  {
    name: 'pattern',
    description: 'What several elements do together: sending a command, raising an alarm, running a procedure, showing telemetry and time, moving between screens. Leave the name off for the list. Read the one you need before you combine elements.',
    inputSchema: { type: 'object', properties: { name: { ...text('Which pattern.'), enum: Object.keys(meta.patterns) } } },
  },
  {
    name: 'screen',
    description: 'A finished screen as a whole HTML page. Start from the nearest one and change it.',
    inputSchema: { type: 'object', properties: { name: { ...text('Which screen.'), enum: Object.keys(meta.screens) } }, required: ['name'] },
  },
  {
    name: 'tokens',
    description: 'The CSS variables, with their values and what each is for.',
    inputSchema: { type: 'object', properties: { category: { ...text('One category. Leave it off for all of them.'), enum: Object.keys(meta.tokens) } } },
  },
  {
    name: 'check',
    description: 'Checks HTML or JSX that uses spx- elements: tags, attributes, values, icons, slots, parts out of place, unknown variables and raw colors. Run it on everything you write.',
    inputSchema: { type: 'object', properties: { code: text('The markup, or a whole file.') }, required: ['code'] },
  },
];

const call = (meta: Meta, name: string, input: Record<string, string>): string => {
  if (name === 'components') return listText(meta);
  if (name === 'rules') {
    const topic = input.topic ?? 'overview';
    if (!Object.hasOwn(meta.rules, topic)) throw new Error(`No topic called "${topic}". They are ${Object.keys(meta.rules).join(', ')}.`);
    return meta.rules[topic]!;
  }
  if (name === 'pattern') {
    if (!input.name) return patternsText(meta);
    if (!Object.hasOwn(meta.patterns, input.name)) throw new Error(`No pattern called "${input.name}". They are ${Object.keys(meta.patterns).join(', ')}.`);
    return meta.patterns[input.name]!;
  }
  if (name === 'screen') {
    if (!input.name || !Object.hasOwn(meta.screens, input.name)) throw new Error(`No screen called "${input.name ?? ''}". They are ${Object.keys(meta.screens).join(', ')}.`);
    return readScreen(input.name);
  }
  if (name === 'tokens') {
    if (input.category && !Object.hasOwn(meta.tokens, input.category)) throw new Error(`No category called "${input.category}". They are ${Object.keys(meta.tokens).join(', ')}.`);
    return tokensText(meta, input.category);
  }
  if (name === 'component') {
    const page = findPage(meta, input.name ?? '');
    if (!page) throw new Error(`No element called "${input.name}". The elements are ${meta.elements.map((element) => element.tag).join(', ')}.`);
    return pageText(meta, page);
  }
  if (name === 'check') {
    const problems = check(input.code ?? '', meta);
    return problems.length ? problems.map(({ line, column, message }) => `${line}:${column} ${message}`).join('\n') : 'No problems found.';
  }
  throw new Error(`No tool called "${name}".`);
};

const answer = (meta: Meta, { method, params }: Request): unknown => {
  if (method === 'initialize') {
    return {
      protocolVersion: params?.protocolVersion ?? '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: { name: 'spacex-unofficial-design-system', version: meta.version },
      instructions: 'spacex-unofficial-design-system is the SpaceX Unofficial Design System: web components for flight displays. Read rules first, pick with components, read component before you write a tag, and run check on what you wrote.',
    };
  }
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: tools(meta) };
  if (method === 'tools/call') {
    try {
      return { content: [{ type: 'text', text: call(meta, params?.name ?? '', params?.arguments ?? {}) }] };
    } catch (error) {
      return { content: [{ type: 'text', text: (error as Error).message }], isError: true };
    }
  }
  throw new Error(`Unknown method ${method}`);
};

/** The Model Context Protocol over standard input and output: one JSON-RPC message to a line. */
export const serve = (meta: Meta): void => {
  const send = (message: object) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
  createInterface({ input: process.stdin }).on('line', (line) => {
    if (!line.trim()) return;
    let request: Request;
    try {
      request = JSON.parse(line) as Request;
    } catch {
      send({ id: null, error: { code: -32700, message: 'That line is not JSON.' } });
      return;
    }
    // A list of messages was allowed once. The protocol dropped it in June 2025, and a client that sends one should hear so.
    if (typeof request?.method !== 'string') {
      send({ id: null, error: { code: -32600, message: 'Send one message to a line, as an object with a method.' } });
      return;
    }
    // A message without an id is a notification, and nobody waits for an answer to it.
    if (request.id === undefined) return;
    try {
      send({ id: request.id, result: answer(meta, request) });
    } catch (error) {
      send({ id: request.id, error: { code: -32601, message: (error as Error).message } });
    }
  });
};
