import type { Attachment } from "./types.js";

export type Rect = { x: number; y: number; w: number; h: number };

export function rectFrom(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): Rect {
  return {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    w: Math.abs(x2 - x1),
    h: Math.abs(y2 - y1),
  };
}

export function labelOf(el: Element): string {
  const id = el.id ? `#${el.id}` : "";
  const classes = el.classList.length
    ? `.${[...el.classList].slice(0, 2).join(".")}`
    : "";
  return `${el.tagName.toLowerCase()}${id}${classes}`;
}

export function selectorOf(el: Element): string {
  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && parts.length < 4) {
    const cls = cur.classList[0] ? `.${cur.classList[0]}` : "";
    parts.unshift(`${cur.tagName.toLowerCase()}${cls}`);
    cur = cur.parentElement;
  }
  return parts.join(" > ");
}

export function captureElement(el: Element): Attachment {
  const rect = el.getBoundingClientRect();
  return {
    id: `e${Date.now()}`,
    kind: "element",
    label: labelOf(el),
    selector: selectorOf(el),
    html: (el.outerHTML || "").slice(0, 4000),
    w: Math.round(rect.width),
    h: Math.round(rect.height),
  };
}

export function captureRegion(
  rect: Rect,
  doc: Document,
  options: { exclude?: (el: Element) => boolean; max?: number } = {},
): Attachment {
  const exclude = options.exclude ?? (() => false);
  const found = new Map<string, Element>();
  for (const fx of [0.15, 0.5, 0.85]) {
    for (const fy of [0.15, 0.5, 0.85]) {
      for (const el of doc.elementsFromPoint(
        rect.x + rect.w * fx,
        rect.y + rect.h * fy,
      )) {
        if (
          el === doc.body ||
          el === doc.documentElement ||
          exclude(el)
        ) {
          continue;
        }
        const key = selectorOf(el);
        if (!found.has(key)) found.set(key, el);
      }
    }
  }
  const elements = [...found.values()]
    .slice(0, options.max ?? 10)
    .map((el) => ({ label: labelOf(el), selector: selectorOf(el) }));
  return {
    id: `s${Date.now()}`,
    kind: "shot",
    w: Math.round(rect.w),
    h: Math.round(rect.h),
    elements,
  };
}
