import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { asRecord, usageFrom } from "./session.ts";
import type { SessionInfo } from "./types.ts";

export type SessionFeed = {
  session: SessionInfo;
  /** Merge a patch into the current session; omitted fields keep their value. */
  setSession: (patch: Partial<SessionInfo>) => void;
  /** The newest session any merge left, not a snapshot from an earlier render. */
  getSession: () => SessionInfo;
  /**
   * Take an ACP `usage_update` into the session. Returns false for any other
   * update, which belongs to the transcript.
   */
  applyUsageUpdate: (update: unknown) => boolean;
};

/**
 * Own the session object: the prop seed and the mutators that write a field.
 * The host fills it: this chat asks no server about a session.
 */
export function useSessionFeed(sessionProp?: SessionInfo): SessionFeed {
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

  const setSession = useCallback((patch: Partial<SessionInfo>) => {
    commit((prev) => ({ ...prev, ...patch }));
  }, []);

  const getSession = useCallback(() => sessionRef.current, []);

  const applyUsageUpdate = useCallback((update: unknown): boolean => {
    const rec = asRecord(update);
    // ACP's `usage_update` is session state, not transcript content.
    if (rec?.sessionUpdate !== "usage_update") return false;
    const usage = usageFrom(rec);
    if (usage) commit((prev) => ({ ...prev, usage }));
    return true;
  }, []);

  return {
    session,
    setSession,
    getSession,
    applyUsageUpdate,
  };
}
