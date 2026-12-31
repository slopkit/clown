/**
 * What a product needs to bring the card of its own tool: `registerTool`, the
 * pieces every card is made of, and the helpers that read a call. A module that
 * imports it before or after `@slopkit/chat` shares the same registry.
 */
export { createElement, Fragment } from "react";
export { registerTool, type ToolRenderers, type ToolSingleProps } from "./v2/registry.ts";
export * from "./v2/card-kit.tsx";
export {
  asRecord,
  byteSize,
  inputOf,
  lineCount,
  num,
  resultOf,
  str,
  useToolEnv,
} from "./v2/tool-env.ts";
export {
  IconCheck,
  IconComment,
  IconCommit,
  IconFolder,
  IconMerge,
  IconNote,
  IconPlan,
  IconQuestion,
  IconSearch,
  IconTag,
} from "./v2/icons.tsx";
export type { ToolLink } from "./v2/builtins.tsx";
export type { SessionInfo, ToolCall } from "./v2/types.ts";
