/**
 * Cards for the coding agents' own planning, web and subagent tools: the head
 * row, and a sheet that shows the call's actual parameters instead of the
 * tool's name alone. Every card keeps the raw toggle.
 */
import type { ComponentType } from "react";
import {
  Card,
  Chip,
  Clamp,
  MarkdownBody,
  Meta,
  MetaPair,
  plural,
  resultError,
} from "./card-kit.tsx";
import { registerTool, type ToolSingleProps } from "./registry.ts";
import { asRecord, byteSize, inputOf, resultOf, str } from "./tool-env.ts";
import type { ToolCall } from "./types.ts";
import { IconAgent, IconCheck, IconGlobe, IconPlan } from "./icons.tsx";

type SearchResult = { title: string; url: string; description: string };

function searchResults(tool: ToolCall): SearchResult[] {
  const result = resultOf(tool);
  const list = Array.isArray(result.results)
    ? result.results
    : Array.isArray(result.web)
      ? result.web
      : [];
  return list
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => ({
      title: str(item.title) ?? str(item.url) ?? "",
      url: str(item.url) ?? str(item.link) ?? "",
      description: str(item.description) ?? str(item.snippet) ?? "",
    }))
    .filter((item) => item.url);
}

function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function WebSearchCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  const query = str(input.query) ?? str(input.q) ?? "";
  const results = searchResults(tool);
  const text = results.length === 0 && Object.keys(result).length === 0 ? tool.output : undefined;
  return (
    <Card
      tool={tool}
      icon={IconGlobe}
      target={query ? `“${query}”` : undefined}
      chips={results.length > 0 ? <Chip>{plural(results.length, "result", "results")}</Chip> : null}
      error={resultError(result)}
    >
      {results.length > 0 ? (
        <Clamp lines={results.length * 3}>
          <ul className="sheet-links">
            {results.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
                <div className="u">{displayUrl(item.url)}</div>
                {item.description ? <div className="s">{item.description}</div> : null}
              </li>
            ))}
          </ul>
        </Clamp>
      ) : text ? (
        <MarkdownBody text={text} />
      ) : null}
    </Card>
  );
}

function WebFetchCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const url = str(input.url) ?? str(input.uri) ?? "";
  const format = str(input.format);
  const text = tool.output ?? "";
  return (
    <Card
      tool={tool}
      icon={IconGlobe}
      link={url ? { href: url, label: displayUrl(url), title: url } : undefined}
    >
      {format || text ? (
        <Meta>
          {format ? <MetaPair k="format" v={format} /> : null}
          {str(input.prompt) ? <MetaPair k="prompt" v={str(input.prompt)} /> : null}
          {text ? <span className="sp">{byteSize(text)}</span> : null}
        </Meta>
      ) : null}
      {text ? <MarkdownBody text={text} /> : null}
    </Card>
  );
}

type Todo = { text: string; state: "done" | "active" | "todo" };

function todosOf(input: Record<string, unknown>): Todo[] {
  const list = Array.isArray(input.todos)
    ? input.todos
    : Array.isArray(input.plan)
      ? input.plan
      : Array.isArray(input.items)
        ? input.items
        : [];
  return list
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => {
      const status = (str(item.status) ?? "").toLowerCase();
      return {
        text: str(item.content) ?? str(item.step) ?? str(item.text) ?? str(item.title) ?? "",
        state:
          status === "completed" || status === "done"
            ? "done"
            : status === "in_progress" || status === "active" || status === "in-progress"
              ? "active"
              : "todo",
      } satisfies Todo;
    });
}

function TodoCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const todos = todosOf(input);
  const done = todos.filter((todo) => todo.state === "done").length;
  return (
    <Card tool={tool} icon={IconPlan} target={todos.length ? `${done} of ${todos.length} done` : undefined}>
      <div className="sheet-plan">
        {todos.map((todo, index) => (
          <div key={index} data-s={todo.state}>
            <span className="m" aria-label={todo.state}>
              {todo.state === "done" ? <IconCheck /> : todo.state === "active" ? "◐" : "○"}
            </span>
            <span>{todo.text}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TaskCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const description = str(input.description) ?? str(input.title);
  const agent = str(input.subagent_type) ?? str(input.subagentType) ?? str(input.agent);
  const prompt = str(input.prompt) ?? "";
  return (
    <Card tool={tool} icon={IconAgent} target={description ?? agent}>
      {agent ? (
        <Meta>
          <MetaPair k="agent" v={agent} />
        </Meta>
      ) : null}
      {prompt ? <MarkdownBody text={prompt} /> : null}
    </Card>
  );
}

/* ---------- registration ---------- */

const CARDS: Record<string, ComponentType<ToolSingleProps>> = {
  web_search: WebSearchCard,
  websearch: WebSearchCard,
  webfetch: WebFetchCard,
  web_fetch: WebFetchCard,
  todowrite: TodoCard,
  todo_write: TodoCard,
  update_plan: TodoCard,
  task: TaskCard,
  agent: TaskCard,
};

for (const [name, single] of Object.entries(CARDS)) {
  registerTool(name, { single });
}
