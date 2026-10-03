import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { appendPart } from "../model/merge-parts.js";
import { userPromptNav } from "../model/prompt-nav.js";
import { sessionPartFromAcp } from "../model/session-part.js";
import type { ChatItem, ChatPart, ChatStatus, UserPrompt } from "../model/types.js";
import type { ChatSource } from "../transport/source.js";
import { ChatComposer } from "./ChatComposer.js";
import { ChatPromptNav } from "./ChatPromptNav.js";
import { ChatStatus as ChatStatusView } from "./ChatStatus.js";
import {
  ChatTranscript,
  preferredBehavior,
  type ChatDensity,
} from "./ChatTranscript.js";

export type ChatHandle = {
  connect: (source?: ChatSource) => void;
  disconnect: () => void;
  getItems: () => ChatItem[];
  setItems: (items: ChatItem[]) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
};

export type ChatProps = {
  source?: ChatSource;
  items?: ChatItem[];
  density?: ChatDensity;
  statusLabel?: string;
  renderItem?: (item: ChatItem, index: number) => ReactNode;
  onPrompt?: (text: string) => void;
  onStop?: () => void;
  onStatus?: (status: ChatStatus) => void;
  onNavigate?: (id: string) => void;
  onReady?: (handle: ChatHandle) => void;
};

function toPart(update: unknown): ChatPart {
  if (update && typeof update === "object" && "kind" in update && "text" in update) {
    const item = update as ChatItem;
    return {
      kind: item.kind,
      text: item.text,
      ...(item.tool ? { tool: item.tool } : {}),
    };
  }
  return sessionPartFromAcp(update);
}

function promptItemIndex(items: ChatItem[], id: string): number | undefined {
  const promptIndex = Number.parseInt(id.replace(/^prompt-/, ""), 10);
  if (Number.isNaN(promptIndex)) return undefined;
  let seen = 0;
  for (let index = 0; index < items.length; index += 1) {
    if (items[index].kind !== "user") continue;
    if (seen === promptIndex) return index;
    seen += 1;
  }
  return undefined;
}

const TERMINAL: ChatStatus[] = ["idle", "closed", "error"];

export const Chat = forwardRef<ChatHandle, ChatProps>(function Chat(
  {
    source,
    items: controlledItems,
    density = "comfortable",
    statusLabel,
    renderItem,
    onPrompt,
    onStop,
    onStatus,
    onNavigate,
    onReady,
  },
  ref,
) {
  const [items, setItems] = useState<ChatItem[]>(() => controlledItems ?? []);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [running, setRunning] = useState(false);
  const [prompts, setPrompts] = useState<UserPrompt[]>([]);
  const itemsRef = useRef(items);
  const disposeRef = useRef<(() => void) | null>(null);
  const sourceRef = useRef<ChatSource | undefined>(source);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onStatusRef = useRef(onStatus);
  itemsRef.current = items;
  onStatusRef.current = onStatus;

  useEffect(() => {
    if (source !== undefined) sourceRef.current = source;
  }, [source]);

  useEffect(() => {
    if (controlledItems) setItems(controlledItems);
  }, [controlledItems]);

  useEffect(() => {
    setPrompts(userPromptNav(items));
  }, [items]);

  const applyUpdate = useCallback((update: unknown) => {
    setItems((prev) => appendPart(prev, toPart(update)));
  }, []);

  const disconnect = useCallback(() => {
    disposeRef.current?.();
    disposeRef.current = null;
  }, []);

  const connect = useCallback(
    (nextSource?: ChatSource) => {
      disconnect();
      const active = nextSource ?? sourceRef.current;
      if (!active) return;
      sourceRef.current = active;
      disposeRef.current = active({
        onUpdate: applyUpdate,
        onStatus: (next) => {
          setStatus(next);
          if (TERMINAL.includes(next)) setRunning(false);
          onStatusRef.current?.(next);
        },
        onError: () => {},
      });
    },
    [applyUpdate, disconnect],
  );

  useEffect(() => {
    connect(source);
    return () => disconnect();
  }, [source, connect, disconnect]);

  const submit = useCallback(
    (text: string) => {
      setRunning(true);
      onPrompt?.(text);
    },
    [onPrompt],
  );

  const stop = useCallback(() => {
    setRunning(false);
    onStop?.();
  }, [onStop]);

  const navigate = useCallback(
    (id: string) => {
      onNavigate?.(id);
      const container = containerRef.current;
      if (!container) return;
      const index = promptItemIndex(itemsRef.current, id);
      if (index === undefined) return;
      const nodes = container.querySelectorAll<HTMLElement>(
        "[data-chat-transcript-item]",
      );
      nodes[index]?.scrollIntoView({
        behavior: preferredBehavior(),
        block: "start",
      });
    },
    [onNavigate],
  );

  const handle = useMemo<ChatHandle>(
    () => ({
      connect,
      disconnect,
      getItems: () => itemsRef.current,
      setItems: (next) => setItems(next),
      appendUpdate: applyUpdate,
      clear: () => setItems([]),
    }),
    [connect, disconnect, applyUpdate],
  );

  useImperativeHandle(ref, () => handle, [handle]);

  const readyRef = useRef(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  useEffect(() => {
    if (readyRef.current) return;
    readyRef.current = true;
    onReadyRef.current?.(handle);
  }, [handle]);

  const retry = useCallback(() => connect(), [connect]);

  return (
    <div
      ref={containerRef}
      data-chat
      className="@container flex h-full min-h-0 flex-col"
    >
      <div data-chat-status className="shrink-0">
        <slot name="status">
          <ChatStatusView state={status} label={statusLabel} onRetry={retry} />
        </slot>
      </div>
      <slot>
        <div data-chat-body className="flex min-h-0 flex-1">
          <div data-chat-transcript-host className="min-h-0 min-w-0 flex-1">
            <ChatTranscript
              items={items}
              density={density}
              renderItem={renderItem}
            />
          </div>
          {prompts.length > 0 ? (
            <aside
              data-chat-prompt-rail
              className="hidden w-44 shrink-0 overflow-y-auto border-l border-[var(--vk-color-border)] @[40rem]:block"
            >
              <ChatPromptNav prompts={prompts} onNavigate={navigate} />
            </aside>
          ) : null}
        </div>
        <ChatComposer
          running={running}
          onSubmit={submit}
          onStop={stop}
        />
      </slot>
    </div>
  );
});
