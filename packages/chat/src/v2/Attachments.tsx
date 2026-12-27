import type { Attachment } from "./types.ts";
import { IconClose, IconFile, IconShot } from "./icons.tsx";

export function ElementVisual({
  html,
  w,
  h,
  maxW,
  maxH,
  className,
}: {
  html: string;
  w: number;
  h: number;
  maxW: number;
  maxH: number;
  className?: string;
}) {
  const scale = Math.min(maxW / Math.max(w, 1), maxH / Math.max(h, 1), 1);
  return (
    <div
      className={`evis ${className ?? ""}`}
      style={{ width: Math.max(1, w * scale), height: Math.max(1, h * scale) }}
    >
      <div
        className="evis-inner"
        style={{
          width: Math.max(1, w),
          height: Math.max(1, h),
          transform: `scale(${scale})`,
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export function AttChip({
  a,
  onRemove,
}: {
  a: Attachment;
  onRemove: (id: string) => void;
}) {
  return (
    <span className="att" data-kind={a.kind}>
      {a.kind === "element" ? (
        <ElementVisual html={a.html} w={a.w} h={a.h} maxW={46} maxH={30} />
      ) : a.kind === "file" ? (
        <span className="att-thumb att-file">
          <IconFile />
        </span>
      ) : (
        <span
          className="att-thumb"
          style={{ aspectRatio: `${Math.max(a.w, 1)} / ${Math.max(a.h, 1)}` }}
        >
          <IconShot />
        </span>
      )}
      <span className="att-label">
        {a.kind === "element" ? (
          <>
            {a.label}
            <span className="att-sub">{a.selector}</span>
          </>
        ) : a.kind === "file" ? (
          <>
            {a.name}
            <span className="att-sub">{a.path}</span>
          </>
        ) : (
          <>
            {a.w}×{a.h}
            <span className="att-sub">{a.elements.length} elements under</span>
          </>
        )}
      </span>
      <button
        className="att-x"
        onClick={() => onRemove(a.id)}
        aria-label="Remove attachment"
      >
        <IconClose />
      </button>
    </span>
  );
}

export function AttCard({ a }: { a: Attachment }) {
  if (a.kind === "shot") {
    return (
      <div className="attcard" data-kind="shot">
        <div
          className="attcard-shot"
          style={{ aspectRatio: `${Math.max(a.w, 1)} / ${Math.max(a.h, 1)}` }}
        >
          <IconShot />
        </div>
        <div className="attcard-meta">
          <span className="attcard-title">
            {a.w}×{a.h}
          </span>
          <span className="att-sub">{a.elements.length} elements under</span>
        </div>
        <ul className="attcard-els">
          {a.elements.map((element, index) => (
            <li key={index}>
              <code>{element.label}</code>
              <span className="att-sub">{element.selector}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (a.kind === "file") {
    return (
      <div className="attcard" data-kind="file">
        <div className="attcard-meta">
          <span className="attcard-title">{a.name}</span>
          <span className="att-sub">{a.path}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="attcard" data-kind="element">
      <ElementVisual
        html={a.html}
        w={a.w}
        h={a.h}
        maxW={230}
        maxH={150}
        className="attcard-vis"
      />
      <div className="attcard-meta">
        <span className="attcard-title">{a.label}</span>
        <span className="att-sub">{a.selector}</span>
      </div>
      <details className="attcard-html">
        <summary>Contents</summary>
        <pre>{a.html}</pre>
      </details>
    </div>
  );
}
