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
import { appendPart } from "../model/merge-parts.ts";
import { userPromptNav } from "../model/prompt-nav.ts";
import { sessionPartFromAcp } from "../model/session-part.ts";
import type { ChatItem, ChatPart, ChatStatus, UserPrompt } from "../model/types.ts";
import type { ChatSource } from "../transport/source.ts";
import { ChatComposer } from "./ChatComposer.tsx";
import { ChatPromptNav } from "./ChatPromptNav.tsx";
import { ChatStatus as ChatStatusView } from "./ChatStatus.tsx";
import {
  ChatTranscript,
  preferredBehavior,
  type ChatDensity,
} from "./ChatTranscript.tsx";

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
  disabled?: boolean;
  statusLabel?: string;
  renderItem?: (item: ChatItem, index: number) => ReactNode;
  onPrompt?: (text: string) => void;
  onStop?: () => void;
  onStatus?: (status: ChatStatus) => void;
  onNavigate?: (id: string) => void;
  onReady?: (handle: ChatHandle) => void;
};

function isChatItem(value: unknown): value is ChatItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "key" in value &&
    "kind" in value &&
    "text" in value
  );
}

function toPart(update: unknown): ChatPart {
  if (isChatItem(update)) {
    return {
      kind: update.kind,
      text: update.text,
      ...(update.tool ? { tool: update.tool } : {}),
    };
  }
  return sessionPartFromAcp(update);
}

function applyDecoded(prev: ChatItem[], update: unknown): ChatItem[] {
  if (!Array.isArray(update)) return appendPart(prev, toPart(update));
  return update.reduce<ChatItem[]>((acc, entry) => {
    if (isChatItem(entry)) return [...acc, entry];
    return appendPart(acc, sessionPartFromAcp(entry));
  }, prev);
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
    disabled,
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
    if (controlledItems) setItems(controlledItems);
  }, [controlledItems]);

  useEffect(() => {
    setPrompts(userPromptNav(items));
  }, [items]);

  const applyUpdate = useCallback((update: unknown) => {
    setItems((prev) => applyDecoded(prev, update));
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
    if (source === undefined) {
      sourceRef.current = undefined;
      return () => disconnect();
    }
    sourceRef.current = source;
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
      data-density={density}
      className="@container flex h-full min-h-0 flex-col"
    >
      <div data-chat-status className="shrink-0">
        <slot name="status">
          <ChatStatusView state={status} label={statusLabel} onRetry={retry} />
        </slot>
      </div>
      <slot>
        <div
          data-chat-body
          className="flex min-h-0 flex-1 flex-col @[40rem]:flex-row"
        >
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
              className="order-first shrink-0 overflow-x-auto border-b border-[var(--vk-color-border)] @[40rem]:order-last @[40rem]:w-44 @[40rem]:overflow-y-auto @[40rem]:overflow-x-hidden @[40rem]:border-b-0 @[40rem]:border-l"
            >
              <ChatPromptNav prompts={prompts} onNavigate={navigate} />
            </aside>
          ) : null}
        </div>
        <ChatComposer
          running={running}
          disabled={disabled}
          onSubmit={submit}
          onStop={stop}
        />
      </slot>
    </div>
  );
});
