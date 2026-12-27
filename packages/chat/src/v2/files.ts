import type { FilePreview, SessionInfo } from "./types.js";

/**
 * The session fields a file request needs: where the runtime is, which session,
 * and its credential.
 */
export type FileSession = Pick<
  SessionInfo,
  "baseUrl" | "sessionId" | "token"
>;

/**
 * The query parameters the file endpoints accept.
 *
 * Values are encoded by `requestSessionJson`, so a path that carries `&` or `#`
 * stays one value instead of rewriting the request.
 */
export type FileQuery = {
  /** Read the tree from the agent's home instead of the repository. */
  root?: 1;
  /** The file to read, relative to the session's workdir. */
  path?: string;
};

/**
 * Read one session-scoped endpoint and return its parsed body, or null.
 *
 * `route` is what follows `/v1/sessions/<id>`. This function owns the rest of
 * the request: nothing is sent without a base URL, a session id, and a `fetch`
 * to call, the token rides only in the authorization header, and every failure
 * — a non-ok status, a thrown request, an unparsable body — comes back as null
 * rather than an error. Callers decide whether the body they get is usable:
 * a file tree rejects a body without `files`, while the single-file read and
 * the session hydration merge whatever parsed.
 */
export async function requestSessionJson(
  session: FileSession,
  route: `/${string}`,
  query: FileQuery = {},
): Promise<unknown> {
  const { baseUrl, sessionId, token } = session;
  if (!baseUrl || !sessionId || typeof fetch !== "function") return null;
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  try {
    const response = await fetch(
      `${baseUrl}/v1/sessions/${sessionId}${route}${searchOf(query)}`,
      { headers },
    );
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

/**
 * The single-file read, bound to a session that can change under it.
 *
 * The returned function keeps one identity for the life of the component.
 * `FilesPane` re-reads the open file whenever its `readFile` prop changes, so a
 * reader rebuilt per session update would re-read on every `_rig` update. It
 * resolves the session at call time instead, which also sends a read made
 * after a switch to the new id.
 */
export function sessionFileReader(
  current: () => FileSession,
): (path: string) => Promise<FilePreview | null> {
  return async (path) => {
    const body = await requestSessionJson(current(), "/file", { path });
    return body as FilePreview | null;
  };
}

/** `?root=1`, `?path=a%20b`, or nothing, with each value encoded once. */
function searchOf(query: FileQuery): string {
  const parts = Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`);
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}
