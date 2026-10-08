export type ChatPartKind =
  | "user"
  | "assistant"
  | "thought"
  | "tool"
  | "error"
  | "other";

export type ToolState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-error"
  | "output-denied";

export interface ChatTool {
  id?: string;
  name: string;
  state: ToolState;
  input?: unknown;
  output?: unknown;
  errorText?: string;
}

export interface ChatPart {
  kind: ChatPartKind;
  text: string;
  tool?: ChatTool;
}

export interface ChatItem {
  key: string;
  kind: ChatPartKind;
  text: string;
  tool?: ChatTool;
}

export interface UserPrompt {
  id: string;
  preview: string;
}

export type ChatStatus = "idle" | "connecting" | "open" | "closed" | "error";
