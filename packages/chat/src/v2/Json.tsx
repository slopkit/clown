import { Fragment, type ReactNode } from "react";
import { asRecord, parseJson } from "./tool-env.js";
import type { ToolCall } from "./types.js";

/** Nested values shorter than this, as compact JSON, stay on one line. */
const INLINE_LIMIT = 64;

function Punct({ children }: { children: ReactNode }) {
  return <span className="j-p">{children}</span>;
}

function scalar(value: unknown): ReactNode {
  if (value === null || value === undefined) return <span className="j-null">null</span>;
  if (typeof value === "boolean") return <span className="j-bool">{String(value)}</span>;
  if (typeof value === "number") return <span className="j-num">{String(value)}</span>;
  return <span className="j-str">{JSON.stringify(value)}</span>;
}

/** Syntax-coloured JSON: short objects inline, longer ones indented. */
export function JsonValue({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value === null || typeof value !== "object") return <>{scalar(value)}</>;
  const pad = "  ".repeat(depth);
  const compact = JSON.stringify(value) ?? "";
  const inline = compact.length + depth * 2 <= INLINE_LIMIT;
  if (Array.isArray(value)) {
    if (value.length === 0) return <Punct>[]</Punct>;
    if (inline) {
      return (
        <>
          <Punct>[</Punct>
          {value.map((item, index) => (
            <Fragment key={index}>
              {index > 0 ? <Punct>, </Punct> : null}
              <JsonValue value={item} depth={depth + 1} />
            </Fragment>
          ))}
          <Punct>]</Punct>
        </>
      );
    }
    return (
      <>
        <Punct>[</Punct>
        {"\n"}
        {value.map((item, index) => (
          <Fragment key={index}>
            {pad}
            {"  "}
            <JsonValue value={item} depth={depth + 1} />
            {index < value.length - 1 ? <Punct>,</Punct> : null}
            {"\n"}
          </Fragment>
        ))}
        {pad}
        <Punct>]</Punct>
      </>
    );
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return <Punct>{"{}"}</Punct>;
  if (inline) {
    return (
      <>
        <Punct>{"{ "}</Punct>
        {entries.map(([key, item], index) => (
          <Fragment key={key}>
            {index > 0 ? <Punct>, </Punct> : null}
            <span className="j-key">{JSON.stringify(key)}</span>
            <Punct>: </Punct>
            <JsonValue value={item} depth={depth + 1} />
          </Fragment>
        ))}
        <Punct>{" }"}</Punct>
      </>
    );
  }
  return (
    <>
      <Punct>{"{"}</Punct>
      {"\n"}
      {entries.map(([key, item], index) => (
        <Fragment key={key}>
          {pad}
          {"  "}
          <span className="j-key">{JSON.stringify(key)}</span>
          <Punct>: </Punct>
          <JsonValue value={item} depth={depth + 1} />
          {index < entries.length - 1 ? <Punct>,</Punct> : null}
          {"\n"}
        </Fragment>
      ))}
      {pad}
      <Punct>{"}"}</Punct>
    </>
  );
}

function Cell({ value }: { value: unknown }) {
  // A string keeps its real line breaks: a comment body reads as written.
  if (typeof value === "string") {
    return <span className="j-str">&quot;{value}&quot;</span>;
  }
  if (value !== null && typeof value === "object") {
    return (
      <pre>
        <JsonValue value={value} />
      </pre>
    );
  }
  return <>{scalar(value)}</>;
}

/** The first level of a JSON object as a key-value table. */
export function KvTable({ value, label }: { value: Record<string, unknown>; label?: string }) {
  const entries = Object.entries(value);
  if (entries.length === 0) return <p className="kv-empty">no fields</p>;
  return (
    <table className="kv" aria-label={label}>
      <tbody>
        {entries.map(([key, item]) => (
          <tr key={key}>
            <th scope="row" title={key}>
              {key}
            </th>
            <td>
              <Cell value={item} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Any value: an object as a table, other JSON coloured, text as text. */
export function RawValue({ value, label }: { value: unknown; label?: string }) {
  const rec = asRecord(value);
  if (rec) return <KvTable value={rec} label={label} />;
  if (typeof value === "string") {
    const parsed = parseJson(value);
    if (parsed !== undefined) return <RawValue value={parsed} label={label} />;
    return <pre className="raw-text">{value}</pre>;
  }
  return (
    <pre className="raw-text">
      <JsonValue value={value} />
    </pre>
  );
}

/** A tool's input and output, unformatted: what the harness actually sent. */
export function RawView({ tool }: { tool: ToolCall }) {
  const output = tool.output ?? tool.rawOutput ?? tool.errorText;
  const exit = tool.exitCode !== undefined ? ` · exit ${tool.exitCode}` : "";
  return (
    <div className="raw-view">
      <h4>input</h4>
      {tool.input === undefined ? (
        <p className="kv-empty">none</p>
      ) : (
        <RawValue value={tool.input} label="Input" />
      )}
      <h4>
        output{exit}
      </h4>
      {output === undefined ? (
        <p className="kv-empty">{tool.status === "running" ? "running…" : "none"}</p>
      ) : (
        <RawValue value={output} label="Output" />
      )}
    </div>
  );
}
