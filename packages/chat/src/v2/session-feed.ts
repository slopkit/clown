import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { asRecord, mergeRemote, mergeRigUpdate, usageFrom } from "./session.js";
import type { SessionInfo } from "./types.js";

export type SessionFeedOptions = {
  /**
   * The host-supplied session. A new identity replaces the whole object; the
   * three reads run again only when it changes the base URL, session id, or
   * token.
   */
  session?: SessionInfo;
  /**
   * Called when an idle `_rig/session_context` arrives. The runtime sends it
   * after a turn settles, so it is the only signal that a turn ended when the
   * `session/prompt` response was lost. Turn state belongs to the root, so the
   * hook reports the event instead of importing the turn reducer.
   */
  onSettledTurn?: () => void;
};

export type SessionFeed = {
  session: SessionInfo;
  /** Merge a patch into the current session; omitted fields keep their value. */
  setSession: (patch: Partial<SessionInfo>) => void;
  /** The newest session any merge left, not a snapshot from an earlier render. */
  getSession: () => SessionInfo;
  /**
   * Route a `_rig/*` update, or an ACP `usage_update`, into the session.
   * Returns false for any other update, which belongs to the transcript.
   */
  applyRigUpdate: (update: unknown) => boolean;
};

/**
 * Own the session object: the prop seed, the three REST reads, the `_rig/*`
 * routes, and the mutators that write a field.
 *
 * The payload translations live in `session.ts` as pure functions; this hook
 * only holds the state and runs the requests that feed it.
 */
export function useSessionFeed({
  session: sessionProp,
  onSettledTurn,
}: SessionFeedOptions): SessionFeed {
  const [session, commit] = useState<SessionInfo>(() => sessionProp ?? {});
  // The panes read the newest object, and `getSession` runs from a memoized
  // handle, so it must not close over a rendered value. The ref follows the
  // committed state rather than a render that may be thrown away.
  const sessionRef = useRef(session);
  useLayoutEffect(() => {
    sessionRef.current = session;
  }, [session]);

  // A new prop identity replaces the whole object; it does not merge into the
  // previous one, so a field the host drops is gone.
  useEffect(() => {
    if (sessionProp) commit(sessionProp);
  }, [sessionProp]);

  useEffect(() => {
    const base = session.baseUrl;
    const id = session.sessionId;
    if (!base || !id || typeof fetch !== "function") return;
    let alive = true;
    const headers: Record<string, string> = {};
    if (session.token) headers.authorization = `Bearer ${session.token}`;
    const get = (path: string): Promise<unknown> =>
      fetch(`${base}${path}`, { headers })
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null);
    void Promise.all([
      get(`/v1/sessions/${id}/context`),
      get(`/v1/sessions/${id}/git/status`),
      get(`/v1/sessions/${id}/git/diff`),
    ]).then(([context, git, diff]) => {
      if (!alive) return;
      commit((prev) => mergeRemote(prev, context, git, diff));
    });
    return () => {
      alive = false;
    };
  }, [session.baseUrl, session.sessionId, session.token]);

  const setSession = useCallback((patch: Partial<SessionInfo>) => {
    commit((prev) => ({ ...prev, ...patch }));
  }, []);

  const getSession = useCallback(() => sessionRef.current, []);

  const applyRigUpdate = useCallback(
    (update: unknown): boolean => {
      const rec = asRecord(update);
      const kind = rec?.sessionUpdate;
      // ACP's `usage_update` is session state, not transcript content.
      if (kind === "usage_update") {
        const usage = usageFrom(rec);
        if (usage) commit((prev) => ({ ...prev, usage }));
        return true;
      }
      if (typeof kind !== "string" || !kind.startsWith("_rig/")) return false;
      commit((prev) => mergeRigUpdate(prev, update));
      // The runtime sends `_rig/session_context` after a turn settles. When the
      // `session/prompt` response is lost, this idle status is the only signal
      // that the turn ended; without it every later message queues.
      if (kind === "_rig/session_context" && rec?.status === "idle") {
        onSettledTurn?.();
      }
      return true;
    },
    [onSettledTurn],
  );

  return {
    session,
    setSession,
    getSession,
    applyRigUpdate,
  };
}
