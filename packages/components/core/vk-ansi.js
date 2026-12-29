/**
 * Output of programs as lines of text with colours. Everything else a terminal
 * can do, such as moving the cursor about or naming the window, is left out.
 *
 * @typedef {{ text: string, color: string, bold: boolean }} AnsiSpan `color` is a name from COLORS, or ''
 * @typedef {AnsiSpan[]} AnsiLine
 */

/** Black and white are left out: they would vanish on one of the two grounds. */
const COLORS = ['', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', ''];

// Colours are the sequences that end in m. The others are dropped.
const ESCAPE = /\x1b(?:\[([0-9;:?<=>]*)[ -/]*([@-~])|\][^\x07\x1b]*(?:\x07|\x1b\\)|[PX^_][^\x1b]*\x1b\\|[ -/]*[0-~])/g;
/** The beginning of a sequence whose end has not arrived. */
const HALF = /\x1b(?:\[[0-9;:?<=>]*[ -/]*|\][^\x07\x1b]{0,2000}\x1b?|[ -/]*)?$/;
const CONTROL = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g;
/** A line without an end must not grow for ever. */
const LONGEST = 20_000;

/** Reads pieces that can end anywhere: in a line, a colour or a letter. */
export class AnsiReader {
  /** @param {number} [most] lines to keep */
  constructor(most = 5000) {
    this.most = most;
    /** Oldest first. The last one is still written to. @type {AnsiLine[]} */
    this.lines = [[]];
    /** Lines that were dropped from the beginning. */
    this.dropped = 0;
    this._decoder = new TextDecoder();
    this._rest = '';
    this._color = '';
    this._bold = false;
    this._over = false;
  }

  /** @param {string | Uint8Array} piece */
  push(piece) {
    let text = this._rest + (typeof piece === 'string' ? piece : this._decoder.decode(piece, { stream: true }));
    const half = HALF.exec(text);
    this._rest = half ? half[0] : '';
    if (half) text = text.slice(0, half.index);
    let at = 0;
    for (const m of text.matchAll(ESCAPE)) {
      this._plain(text.slice(at, m.index));
      at = m.index + m[0].length;
      if (m[2] === 'm') this._style(m[1] ?? '');
    }
    this._plain(text.slice(at));
    const over = this.lines.length - this.most;
    // Some room, so that not every line moves all the others.
    if (over > this.most / 5) {
      this.lines.splice(0, over);
      this.dropped += over;
    }
  }

  _plain(text) {
    text.split('\n').forEach((part, i) => {
      if (i) {
        this.lines.push([]);
        this._over = false;
      }
      // A lone \r goes back to the start of the line, as progress bars do.
      part.split('\r').forEach((piece, n) => {
        if (n) this._over = true;
        if (piece) this._write(piece);
      });
    });
  }

  _write(text) {
    const clean = text.replace(CONTROL, '');
    if (!clean) return;
    if (this._over) {
      this.lines[this.lines.length - 1] = [];
      this._over = false;
    }
    const line = this.lines[this.lines.length - 1];
    if (line.reduce((n, s) => n + s.text.length, 0) > LONGEST) return;
    const last = line[line.length - 1];
    if (last && last.color === this._color && last.bold === this._bold) last.text += clean;
    else line.push({ text: clean, color: this._color, bold: this._bold });
  }

  _style(codes) {
    const list = codes.split(/[;:]/).map(Number);
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c === 0) { this._color = ''; this._bold = false; }
      else if (c === 1) this._bold = true;
      else if (c === 22) this._bold = false;
      else if (c === 39) this._color = '';
      else if (c >= 30 && c <= 37) this._color = COLORS[c - 30];
      else if (c >= 90 && c <= 97) this._color = COLORS[c - 90];
      else if (c === 38 || c === 48) {
        // 5;n names one of 256 colours, 2;r;g;b mixes one. Only the first 16 are kept.
        const n = list[i + 2] ?? 0;
        if (c === 38) this._color = list[i + 1] === 5 && n < 16 ? COLORS[n % 8] : '';
        i += list[i + 1] === 5 ? 2 : 4;
      }
    }
  }
}
