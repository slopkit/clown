import { escapeHtml } from '@slopkit/core/vk-utils.js';

/** @param {string} cls @param {string} text */
function span(cls, text) {
  return `<span class="${cls}">${escapeHtml(text)}</span>`;
}

/** @param {string} lang */
export function normalizeLang(lang) {
  const l = String(lang || 'text').toLowerCase();
  if (l === 'javascript') return 'js';
  if (l === 'htm') return 'html';
  return l;
}

const JS_KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'default', 'delete', 'do', 'else', 'export', 'extends', 'false', 'finally',
  'for', 'from', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new',
  'null', 'of', 'return', 'static', 'super', 'switch', 'this', 'throw',
  'true', 'try', 'typeof', 'undefined', 'var', 'void', 'while', 'yield',
]);

const JS_BUILTINS = new Set([
  'console', 'document', 'window', 'Math', 'JSON', 'Promise', 'Array',
  'Object', 'String', 'Number', 'Boolean', 'Date', 'Map', 'Set',
]);

/** @param {string} code */
function highlightJavaScript(code) {
  let out = '';
  let i = 0;

  while (i < code.length) {
    const rest = code.slice(i);

    if (/^\s+/.test(rest)) {
      const m = rest.match(/^\s+/);
      out += m[0];
      i += m[0].length;
      continue;
    }

    if (rest.startsWith('//')) {
      const end = rest.indexOf('\n');
      const chunk = end === -1 ? rest : rest.slice(0, end);
      out += span('hl-comment', chunk);
      i += chunk.length;
      continue;
    }

    if (rest.startsWith('/*')) {
      const end = rest.indexOf('*/');
      const chunk = end === -1 ? rest : rest.slice(0, end + 2);
      out += span('hl-comment', chunk);
      i += chunk.length;
      continue;
    }

    if (/^(['"`])/.test(rest)) {
      const quote = rest[0];
      let j = 1;
      while (j < rest.length) {
        if (rest[j] === '\\') { j += 2; continue; }
        if (rest[j] === quote) { j++; break; }
        j++;
      }
      out += span('hl-string', rest.slice(0, j));
      i += j;
      continue;
    }

    if (/^\d/.test(rest)) {
      const m = rest.match(/^\d+(?:\.\d+)?/);
      out += span('hl-number', m[0]);
      i += m[0].length;
      continue;
    }

    if (/^[a-zA-Z_$]/.test(rest)) {
      const m = rest.match(/^[a-zA-Z_$][\w$]*/);
      const word = m[0];
      if (JS_KEYWORDS.has(word)) out += span('hl-keyword', word);
      else if (JS_BUILTINS.has(word)) out += span('hl-builtin', word);
      else out += escapeHtml(word);
      i += word.length;
      continue;
    }

    out += escapeHtml(rest[0]);
    i += 1;
  }

  return out;
}

/** @param {string} tail */
function highlightAttributes(tail) {
  let out = '';
  while (tail.length) {
    if (/^\s+/.test(tail)) {
      const ws = tail.match(/^\s+/)[0];
      out += ws;
      tail = tail.slice(ws.length);
      continue;
    }
    if (tail.startsWith('>') || tail.startsWith('/>')) {
      const punct = tail.startsWith('/>') ? '/>' : '>';
      out += span('hl-punct', punct);
      tail = tail.slice(punct.length);
      continue;
    }
    const attr = tail.match(/^([\w-:]+)(=(?:"[^"]*"|'[^']*'|[^\s>]+))?/);
    if (!attr) {
      out += escapeHtml(tail[0]);
      tail = tail.slice(1);
      continue;
    }
    out += span('hl-attr', attr[1]);
    if (attr[2]) {
      const eqVal = attr[2];
      out += span('hl-punct', eqVal[0]);
      out += span('hl-string', eqVal.slice(1));
    }
    tail = tail.slice(attr[0].length);
  }
  return out;
}

/** @param {string} code */
function highlightMarkup(code) {
  const leading = code.match(/^\s*/)[0];
  const trimmed = code.slice(leading.length);

  if (!trimmed) return code;

  if (/^\/?>$/.test(trimmed)) {
    return leading + span('hl-punct', trimmed);
  }

  if (!trimmed.startsWith('<') && /^[\w:-]+(=|\s|$)/.test(trimmed)) {
    return leading + highlightAttributes(trimmed);
  }

  let out = '';
  let i = 0;

  while (i < code.length) {
    const rest = code.slice(i);

    if (rest.startsWith('<!--')) {
      const end = rest.indexOf('-->');
      const chunk = end === -1 ? rest : rest.slice(0, end + 3);
      out += span('hl-comment', chunk);
      i += chunk.length;
      continue;
    }

    if (rest.startsWith('</') || rest.startsWith('<')) {
      const close = rest.indexOf('>');
      if (close === -1) {
        const partial = rest.match(/^<\/?([\w-]+)([\s\S]*)$/);
        if (partial && !rest.startsWith('</')) {
          out += span('hl-punct', '<');
          out += span('hl-tag', partial[1]);
          out += highlightAttributes(partial[2]);
        } else if (partial && rest.startsWith('</')) {
          out += span('hl-punct', '</');
          out += span('hl-tag', partial[1]);
          out += highlightAttributes(partial[2]);
        } else {
          out += span('hl-tag', rest);
        }
        break;
      }
      const tag = rest.slice(0, close + 1);
      out += highlightTag(tag);
      i += close + 1;
      continue;
    }

    out += escapeHtml(rest[0]);
    i += 1;
  }

  return out;
}

/** @param {string} tag */
function highlightTag(tag) {
  const open = tag.match(/^<\/?([\w-]+)/);
  if (!open) return span('hl-tag', tag);

  const name = open[1];
  const isClose = tag.startsWith('</');
  let out = span('hl-punct', tag.slice(0, isClose ? 2 : 1));
  out += span('hl-tag', name);

  const tail = tag.slice((isClose ? 2 : 1) + name.length);
  if (isClose) {
    out += span('hl-punct', tail);
    return out;
  }

  out += highlightAttributes(tail);
  return out;
}

/** @param {string} code */
function highlightJson(code) {
  let out = '';
  let i = 0;

  while (i < code.length) {
    const rest = code.slice(i);

    if (/^\s+/.test(rest)) {
      const m = rest.match(/^\s+/);
      out += m[0];
      i += m[0].length;
      continue;
    }

    if (/^"/.test(rest)) {
      let j = 1;
      while (j < rest.length) {
        if (rest[j] === '\\') { j += 2; continue; }
        if (rest[j] === '"') { j++; break; }
        j++;
      }
      const str = rest.slice(0, j);
      const after = rest.slice(j).match(/^\s*:/);
      out += span(after ? 'hl-attr' : 'hl-string', str);
      i += j;
      continue;
    }

    if (/^-?\d/.test(rest)) {
      const m = rest.match(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
      out += span('hl-number', m[0]);
      i += m[0].length;
      continue;
    }

    if (/^(true|false|null)/.test(rest)) {
      const m = rest.match(/^(true|false|null)/);
      out += span('hl-keyword', m[0]);
      i += m[0].length;
      continue;
    }

    if (/^[{}[\]:,]/.test(rest)) {
      out += span('hl-punct', rest[0]);
      i += 1;
      continue;
    }

    out += escapeHtml(rest[0]);
    i += 1;
  }

  return out;
}

/** @param {string} code @param {string} [lang] */
export function highlightCode(code, lang) {
  const l = normalizeLang(lang);
  if (!code) return '';
  if (l === 'html' || l === 'xml') return highlightMarkup(code);
  if (l === 'js') return highlightJavaScript(code);
  if (l === 'json') return highlightJson(code);
  return escapeHtml(code);
}
