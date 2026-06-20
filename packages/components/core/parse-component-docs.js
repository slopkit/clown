/**
 * Parse and format `@vk-component` doc blocks in component source files.
 *
 * Block format (placed immediately before `export class`):
 *
 *   /**
 *    * @vk-component
 *    * One-line description.
 *    * @category forms
 *    * @attr variant string values=primary|secondary default=primary
 *    * @slot default - Main content
 *    * @event vk-change - { value: string }
 *    * @example <vk-button>Save</vk-button>
 *    *\/
 */

/** @typedef {{ name: string, type: string, values: string[], default: string, description: string }} VkDocAttr */
/** @typedef {{ name: string, description: string }} VkDocSlot */
/** @typedef {{ name: string, description: string }} VkDocEvent */
/** @typedef {{ description: string, category: string, attrs: VkDocAttr[], slots: VkDocSlot[], events: VkDocEvent[], example: string }} VkComponentDocs */

const BLOCK_RE = /\/\*\*[\s\S]*?@vk-component[\s\S]*?\*\//;

/** @param {string} source */
export function parseVkComponentDocs(source) {
  const m = source.match(BLOCK_RE);
  if (!m) return null;

  /** @type {VkComponentDocs} */
  const doc = { description: '', category: '', attrs: [], slots: [], events: [], example: '' };

  const body = m[0]
    .replace(/^\/\*\*\s?/, '')
    .replace(/\s?\*\/$/, '')
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trimEnd())
    .map((l) => l.trim())
    .filter((l, i, arr) => l.length > 0 || (i > 0 && arr[i - 1]?.startsWith('@example')));

  let inExample = false;
  /** @type {string[]} */
  const exampleLines = [];

  for (const line of body) {
    if (line === '@vk-component') continue;
    if (line.startsWith('@category ')) {
      inExample = false;
      doc.category = line.slice(10).trim();
    } else if (line.startsWith('@attr ')) {
      inExample = false;
      const parsed = parseAttrLine(line.slice(6));
      if (parsed) doc.attrs.push(parsed);
    } else if (line.startsWith('@slot ')) {
      inExample = false;
      doc.slots.push(parseSlotLine(line.slice(6)));
    } else if (line.startsWith('@event ')) {
      inExample = false;
      doc.events.push(parseEventLine(line.slice(7)));
    } else if (line.startsWith('@example')) {
      inExample = true;
      const rest = line.slice(9).trim();
      if (rest) exampleLines.push(rest);
    } else if (inExample) {
      exampleLines.push(line);
    } else if (!line.startsWith('@')) {
      doc.description = line;
    }
  }

  if (exampleLines.length) doc.example = exampleLines.join('\n').trim();

  return doc;
}

/** @param {string} line */
function parseAttrLine(line) {
  const head = line.match(/^(\S+)\s+(\S+)/);
  if (!head) return null;

  let rest = line.slice(head[0].length).trim();
  /** @type {VkDocAttr} */
  const attr = {
    name: head[1],
    type: head[2],
    values: [],
    default: '',
    description: '',
  };

  const valuesMatch = rest.match(/values=([^\s]+)/);
  if (valuesMatch) {
    attr.values = valuesMatch[1].split('|');
    rest = rest.replace(/values=[^\s]+/, '').trim();
  }

  const defaultMatch = rest.match(/default=([^\s]+)/);
  if (defaultMatch) {
    attr.default = defaultMatch[1];
    rest = rest.replace(/default=[^\s]+/, '').trim();
  }

  if (rest.startsWith('- ')) attr.description = rest.slice(2).trim();
  else if (rest) attr.description = rest;

  return attr;
}

/** @param {string} line */
function parseSlotLine(line) {
  const dash = line.indexOf(' - ');
  if (dash === -1) return { name: line.trim(), description: '' };
  return { name: line.slice(0, dash).trim(), description: line.slice(dash + 3).trim() };
}

/** @param {string} line */
function parseEventLine(line) {
  const dash = line.indexOf(' - ');
  if (dash === -1) return { name: line.trim(), description: '' };
  return { name: line.slice(0, dash).trim(), description: line.slice(dash + 3).trim() };
}

/**
 * @param {Partial<VkComponentDocs> & { category: string, description: string }} meta
 */
export function formatVkDocBlock(meta) {
  const lines = ['/**', ' * @vk-component', ` * ${meta.description}`, ` * @category ${meta.category}`];

  for (const a of meta.attrs || []) {
    if (a.name === '(default)') continue;
    let line = ` * @attr ${a.name} ${a.type || 'string'}`;
    if (a.values?.length) line += ` values=${a.values.join('|')}`;
    if (a.default != null && a.default !== '') line += ` default=${a.default}`;
    if (a.description) line += ` - ${a.description}`;
    lines.push(line);
  }

  for (const s of meta.slots || []) {
    const name = s.name === '(default)' ? 'default' : s.name;
    lines.push(` * @slot ${name}${s.description ? ` - ${s.description}` : ''}`);
  }

  for (const e of meta.events || []) {
    lines.push(` * @event ${e.name}${e.description ? ` - ${e.description}` : ''}`);
  }

  if (meta.example) {
    const lines2 = meta.example.trim().split('\n');
    if (lines2.length === 1) {
      lines.push(` * @example ${lines2[0]}`);
    } else {
      lines.push(' * @example');
      for (const l of lines2) lines.push(` * ${l}`);
    }
  }

  lines.push(' */', '');
  return lines.join('\n');
}

/** @param {VkDocAttr} a */
function formatAttrForSkill(a) {
  let line = a.name;
  if (a.values.length) line += `: ${a.values.join('|')}`;
  else if (a.type === 'boolean') line += ': bool';
  else if (a.type === 'number') line += ': num';
  else line += ': string';
  if (a.default) line += ` = ${a.default}`;
  if (a.description) line += ` — ${a.description}`;
  return line;
}

/**
 * @param {string} tag e.g. vk-button
 * @param {VkComponentDocs} doc
 * @param {{ category: string, path: string, where: string }} ctx
 */
export function renderComponentSkillMd(tag, doc, ctx) {
  const lines = [
    `# ${tag}`,
    '',
    `${ctx.category} · \`${ctx.path}\``,
    '',
    doc.description,
    '',
  ];

  if (doc.attrs.length) {
    lines.push('## attrs', ...doc.attrs.map(formatAttrForSkill), '');
  }

  if (doc.slots.length) {
    lines.push('## slots', ...doc.slots.map((s) => {
      const name = s.name === 'default' ? 'default' : s.name;
      return s.description ? `${name} — ${s.description}` : name;
    }), '');
  }

  if (doc.events.length) {
    lines.push('## events', ...doc.events.map((e) =>
      e.description ? `${e.name} — ${e.description}` : e.name,
    ), '');
  }

  if (doc.example) {
    lines.push('## example', '', doc.example, '');
  }

  if (ctx.where) {
    lines.push('## mentions', '', ctx.where, '');
  }

  return lines.join('\n').trimEnd() + '\n';
}

/** @param {string} source @param {string} block */
export function injectVkDocBlock(source, block) {
  if (BLOCK_RE.test(source)) {
    return source.replace(BLOCK_RE, block.trimEnd());
  }
  const anchor = source.match(/^export class Vk/m);
  if (!anchor) throw new Error('Could not find export class anchor');
  return source.replace(/(export class Vk)/, `${block}$1`);
}
