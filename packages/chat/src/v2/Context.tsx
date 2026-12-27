import { useState } from "react";
import type { SessionInfo } from "./types.ts";
import { Ext } from "./Tree.tsx";
import {
  IconBranch,
  IconCheck,
  IconCommit,
  IconCopy,
  IconExternal,
  IconFolder,
  IconLock,
  IconServer,
  IconSpark,
} from "./icons.tsx";

function CopyBtn({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="copy"
      title="Copy"
      aria-label="Copy"
      onClick={() => {
        void navigator.clipboard?.writeText(value);
        setDone(true);
        window.setTimeout(() => setDone(false), 1200);
      }}
    >
      {done ? <IconCheck /> : <IconCopy />}
    </button>
  );
}

const k = (n: number) => `${(n / 1000).toFixed(1)}k`;

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export type ContextStats = { turns: number; tools: number };

export function ContextPane({
  session,
  stats,
}: {
  session: SessionInfo;
  /** Counted from the transcript; a host-set `session.turns`/`tools` wins. */
  stats?: ContextStats;
}) {
  // Only a reported reading is drawn. A made-up default would show an empty
  // meter that reads as "nothing used" instead of "not known".
  const usage = session.usage;
  const pct = usage
    ? Math.min(100, Math.max(0, Math.round((usage.used / usage.size) * 100)))
    : 0;
  const turns = session.turns ?? stats?.turns ?? 0;
  const tools = session.tools ?? stats?.tools ?? 0;
  return (
    <div className="pane-pad ctx">
      <section className="ctx-hero">
        <span className="ctx-mark" aria-hidden="true">
          <IconSpark />
        </span>
        <div className="ctx-who">
          <Ext href={session.agentHref}>
            <span className="ctx-name">{session.agent ?? "agent"}</span>
          </Ext>
          <span className="ctx-sub">
            <Ext href={session.repoHref}>{session.repo ?? "repository"}</Ext> ·
            repository agent
          </span>
        </div>
        <span className="ctx-status">
          <span className="live" aria-hidden="true" />
          {session.status ?? "idle"}
        </span>
      </section>

      <section className="ctx-usage">
        <div className="ctx-usage-top">
          <span>Context window</span>
          {usage ? (
            <span className="mono">
              {k(usage.used)} / {Math.round(usage.size / 1000)}k · {pct}%
            </span>
          ) : (
            <span>not reported</span>
          )}
        </div>
        {usage ? (
          <div
            className="meter"
            role="meter"
            aria-label="Context window used"
            aria-valuemin={0}
            aria-valuemax={usage.size}
            aria-valuenow={Math.min(usage.used, usage.size)}
            aria-valuetext={`${pct}%`}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
        ) : null}
        <div className="ctx-usage-sub">
          {plural(turns, "turn", "turns")} ·{" "}
          {plural(tools, "tool call", "tool calls")}
        </div>
      </section>

      <section className="sect">
        <h3>Session</h3>
        <dl className="facts">
          <div className="fact">
            <dt>
              <IconBranch />
              Branch
            </dt>
            <dd>
              <Ext href={session.branchHref}>
                <code>{session.branch ?? "—"}</code>
              </Ext>
            </dd>
          </div>
          <div className="fact">
            <dt>
              <IconCommit />
              Base
            </dt>
            <dd className="with-copy">
              <Ext href={session.baseHref}>
                <code>{session.baseRef ?? session.base ?? "HEAD"}</code>
              </Ext>
              <CopyBtn value={session.baseRef ?? session.base ?? "HEAD"} />
            </dd>
          </div>
          <div className="fact">
            <dt>
              <IconServer />
              Backend
            </dt>
            <dd>{session.backend ?? "—"}</dd>
          </div>
          <div className="fact">
            <dt>
              <IconFolder />
              Workdir
            </dt>
            <dd className="with-copy">
              <code>{session.workdir ?? "—"}</code>
              <CopyBtn value={session.workdir ?? ""} />
            </dd>
          </div>
          <div className="fact">
            <dt>Image</dt>
            <dd className="with-copy">
              {session.image?.startsWith("http") ? (
                <Ext href={session.image}>
                  <code>{session.image}</code>
                </Ext>
              ) : (
                <code>{session.image ?? "—"}</code>
              )}
              {session.image ? <CopyBtn value={session.image} /> : null}
            </dd>
          </div>
          <div className="fact">
            <dt>Session</dt>
            <dd className="with-copy">
              <code>{session.sessionId ?? "—"}</code>
              <CopyBtn value={session.sessionId ?? ""} />
            </dd>
          </div>
          <div className="fact">
            <dt>Uptime</dt>
            <dd>{session.uptime ?? "—"}</dd>
          </div>
        </dl>
      </section>

      {session.layers && session.layers.length > 0 ? (
        <section className="sect">
          <h3>
            Layers<span className="sect-note">composed in order</span>
          </h3>
          <ol className="stack">
            {session.layers.map((layer, index) => (
              <li key={layer.name} className="stack-row">
                <span className="stack-idx">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="stack-dot" aria-hidden="true" />
                <a
                  className="stack-name"
                  href={layer.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {layer.name}
                  <IconExternal class="ext-ic" />
                </a>
                <span className="stack-role">{layer.role}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {session.context && session.context.length > 0 ? (
        <section className="sect">
          <h3>context.json</h3>
          <dl className="facts">
            {session.context.map(([key, value]) => (
              <div className="fact" key={key}>
                <dt>{key}</dt>
                <dd>
                  {value.includes("secret") ? (
                    <span className="secret">
                      <IconLock />
                      <span>{value}</span>
                    </span>
                  ) : (
                    <code>{value}</code>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  );
}
