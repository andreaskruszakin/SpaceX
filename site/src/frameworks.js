// The React and the Vue of an example, written from its HTML in the browser. NAMES comes from the build: each element's file, and the kind and property of its attributes.
const VOID = new Set(['img', 'br', 'hr', 'input', 'link', 'meta', 'source']);
const JSX = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan' };
const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
const key = (name) => (/^[\w$]+$/.test(name) ? name : `'${name}'`);

/** JSON as a person writes it in code: no quotes round the names. */
const literal = (value) => {
  if (Array.isArray(value)) return `[${value.map(literal).join(', ')}]`;
  if (value && typeof value === 'object') return `{ ${Object.entries(value).map(([name, item]) => `${key(name)}: ${literal(item)}`).join(', ')} }`;
  return typeof value === 'string' ? `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'` : String(value);
};
const styles = (text) =>
  `{{ ${text.split(';').map((part) => part.trim()).filter(Boolean).map((part) => {
    const at = part.indexOf(':');
    const name = part.slice(0, at).trim();
    return `${name.startsWith('--') ? `'${name}'` : camel(name)}: ${literal(part.slice(at + 1).trim())}`;
  }).join(', ')} }}`;
const attribute = (tag, name, value) => {
  const [kind, property] = NAMES[tag]?.of[name] ?? [];
  if (name === 'style') return `style=${styles(value)}`;
  if (kind === 'boolean') return property;
  if (kind === 'number') return `${property}={${value}}`;
  if (kind === 'json') return `${property}={${literal(JSON.parse(value))}}`;
  const as = property ?? JSX[name] ?? name;
  if (value === '') return as;
  return /["{}\\\n]/.test(value) ? `${as}={${literal(value)}}` : `${as}="${value}"`;
};
const words = (text) => text.replace(/[{}<>]/g, (sign) => `{'${sign}'}`);

const jsx = (node, depth) => {
  const pad = '  '.repeat(depth);
  if (node.nodeType === Node.COMMENT_NODE) return [`${pad}{/* ${node.data.trim()} */}`];
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.data.replace(/\s+/g, ' ').trim();
    if (!text) return [];
    // JSX drops a space at the end of a line, so one that stands between a word and an element is written out.
    const before = node.previousElementSibling && /^ +\S/.test(node.data) ? "{' '}" : '';
    const after = node.nextElementSibling && /\S +$/.test(node.data) ? "{' '}" : '';
    return [`${pad}${before}${words(text)}${after}`];
  }
  const tag = node.localName;
  const open = `<${[tag, ...[...node.attributes].map(({ name, value }) => attribute(tag, name, value))].join(' ')}`;
  if (tag === 'style') return [`${pad}${open}>{\`${node.textContent.replaceAll('`', '\\`').trim()}\`}</style>`];
  const inside = [...node.childNodes].flatMap((child) => jsx(child, depth + 1));
  if (!inside.length) return [VOID.has(tag) || tag.includes('-') ? `${pad}${open} />` : `${pad}${open}></${tag}>`];
  const line = `${pad}${open}>${inside[0].trim()}</${tag}>`;
  // Text and one short child stay on the line of the element, the way the HTML has them.
  if (inside.length === 1 && (![...node.children].length || (line.length < 90 && !node.innerHTML.includes('\n')))) return [line];
  return [`${pad}${open}>`, ...inside, `${pad}</${tag}>`];
};

const read = (html) => {
  const holder = document.createElement('template');
  holder.innerHTML = html;
  const files = [...new Set([...holder.content.querySelectorAll('*')].map((node) => NAMES[node.localName]?.file).filter(Boolean))].sort();
  return { nodes: [...holder.content.childNodes], imports: files.map((file) => `import 'spacex-unofficial-design-system/components/${file}.js';`).join('\n') };
};

export const react = (html) => {
  const { nodes, imports } = read(html);
  let parts = nodes.flatMap((node) => jsx(node, 1));
  const one = nodes.filter((node) => node.nodeType !== Node.TEXT_NODE || node.data.trim()).length === 1;
  if (!one) parts = ['  <>', ...parts.map((line) => `  ${line}`), '  </>'];
  return `import 'spacex-unofficial-design-system/spacex.css';\n${imports}\nimport type {} from 'spacex-unofficial-design-system/react';\n\nexport const Example = () => (\n${parts.join('\n')}\n);`;
};
/** Vue hands a plain attribute over as text, so numbers and lists are bound. */
const bound = (html) =>
  html.replace(/<(spx-[\w-]+)((?:\s+[\w-]+(?:="[^"]*"|='[^']*')?)*)/g, (_, tag, attributes) =>
    `<${tag}${attributes.replace(/([\w-]+)=(?:"([^"]*)"|'([^']*)')/g, (whole, name, double, single) => {
      const kind = NAMES[tag]?.of[name]?.[0];
      const value = double ?? single;
      return kind === 'number' ? `:${name}="${value}"` : kind === 'json' ? `:${name}="${literal(JSON.parse(value))}"` : whole;
    })}`,
  );
export const vue = (html) => {
  const { imports } = read(html);
  return `<script setup>\nimport 'spacex-unofficial-design-system/spacex.css';\n${imports}\n</script>\n\n<template>\n${bound(html).split('\n').map((line) => (line ? `  ${line}` : line)).join('\n')}\n</template>`;
};
