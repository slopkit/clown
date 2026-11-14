import { useCallback, useEffect, useRef, useState } from "react";
import type { Side, Tab, Theme } from "./types.js";

const PREFS_KEY = "slopkit.chat.prefs";

type Prefs = {
  pane?: Side;
  sidew?: number;
  inspw?: number;
  theme?: Theme;
  tab?: Tab;
  insp?: Tab;
};

/**
 * The stored window. Anything that is not a plain object (invalid JSON, a
 * literal `null`, an array) counts as no record, so a corrupt entry opens the
 * default window instead of throwing on the first read.
 */
function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null &&
      typeof parsed === "object" &&
      !Array.isArray(parsed)
      ? (parsed as Prefs)
      : {};
  } catch {
    return {};
  }
}

function savePrefs(prefs: Prefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* Unreadable storage keeps the window working. */
  }
}

export type LayoutPrefsOptions = {
  /** Prop values that win over the stored record; the root re-applies them. */
  initialSide?: Side;
  initialTheme?: Theme;
  onLayout?: (side: Side) => void;
  onTab?: (tab: Tab) => void;
  onTheme?: (theme: Theme) => void;
};

export type LayoutPrefs = {
  side: Side;
  paneW: number;
  inspW: number;
  theme: Theme;
  tab: Tab;
  inspect: Tab;
  setSide: (side: Side) => void;
  setPaneW: (width: number) => void;
  setInspW: (width: number) => void;
  setTheme: (theme: Theme) => void;
  setTab: (tab: Tab) => void;
  setInspect: (tab: Tab) => void;
  /** Layout changes the host hears about: the display menu and the handle. */
  setSideAndEmit: (side: Side) => void;
  /** Main tab changes the host hears about: the top and side strips. */
  setTabAndEmit: (tab: Tab) => void;
};

/**
 * Owns the layout preferences: the six values, their setters, the storage
 * record, and the host reports. The record is read during the first render so
 * the first paint already shows the stored window.
 */
export function useLayoutPrefs({
  initialSide,
  initialTheme,
  onLayout,
  onTab,
  onTheme,
}: LayoutPrefsOptions = {}): LayoutPrefs {
  const [saved] = useState(loadPrefs);
  const [side, setSide] = useState<Side>(initialSide ?? saved.pane ?? "none");
  const [paneW, setPaneW] = useState(Number(saved.sidew ?? 240));
  const [inspW, setInspW] = useState(Number(saved.inspw ?? 380));
  const [theme, setTheme] = useState<Theme>(
    initialTheme ?? saved.theme ?? "light",
  );
  const [tab, setTab] = useState<Tab>(saved.tab ?? "chat");
  const [inspect, setInspect] = useState<Tab>(saved.insp ?? "diff");

  useEffect(() => {
    savePrefs({
      pane: side,
      sidew: paneW,
      inspw: inspW,
      theme,
      tab,
      insp: inspect,
    });
  }, [side, paneW, inspW, theme, tab, inspect]);

  // The theme reports from its value, so the host hears it on mount and on
  // change, including a change that came from the theme prop.
  useEffect(() => {
    onTheme?.(theme);
  }, [theme, onTheme]);

  // The root rebuilds its callbacks on every render, and the chat element keeps
  // the handle it was given first, which calls `setSideAndEmit`. Reading the
  // reports through refs keeps both setters stable without freezing the
  // callbacks they call.
  const onLayoutRef = useRef(onLayout);
  onLayoutRef.current = onLayout;
  const onTabRef = useRef(onTab);
  onTabRef.current = onTab;

  // The two reporting setter paths stay apart from the plain setters: a prop
  // override sets a value silently, a menu or tab strip reports it.
  const setSideAndEmit = useCallback((next: Side) => {
    setSide(next);
    onLayoutRef.current?.(next);
  }, []);
  const setTabAndEmit = useCallback((next: Tab) => {
    setTab(next);
    onTabRef.current?.(next);
  }, []);

  return {
    side,
    paneW,
    inspW,
    theme,
    tab,
    inspect,
    setSide,
    setPaneW,
    setInspW,
    setTheme,
    setTab,
    setInspect,
    setSideAndEmit,
    setTabAndEmit,
  };
}
