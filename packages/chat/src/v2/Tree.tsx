import { useEffect, useRef, useState, type ReactNode } from "react";
import type { FileTreeOptions, GitStatus, GitStatusEntry } from "@pierre/trees";
import type { FileDiff, GitEntry } from "./types.js";
import { CodeBlock } from "./CodeBlock.js";
import { DiffView } from "./Diff.js";
import { IconChevron, IconExternal, IconTree } from "./icons.js";

type TreesModule = typeof import("@pierre/trees/react");

let treesPromise: Promise<TreesModule> | undefined;

function loadTrees(): Promise<TreesModule> {
  if (!treesPromise) treesPromise = import("@pierre/trees/react");
  return treesPromise;
}

function useTreesModule(): TreesModule | null {
  const [mod, setMod] = useState<TreesModule | null>(null);
  useEffect(() => {
    let alive = true;
    loadTrees().then(
      (loaded) => {
        if (alive) setMod(loaded);
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, []);
  return mod;
}

function TreeInner({
  mod,
  options,
}: {
  mod: TreesModule;
  options: FileTreeOptions;
}) {
  const { model } = mod.useFileTree(options);
  const FileTree = mod.FileTree;
  // `useFileTree` snapshots its options once; later prop changes must be pushed
  // into the model explicitly. Paths arrive lazily (Files/Git), so reset on
  // change or the tree would stay stuck on its first, empty path set. The model
  // is already built with the initial options, so skip the mount call.
  const paths = options.paths ?? [];
  const pathsKey = paths.join("\u0000");
  const statusKey = JSON.stringify(options.gitStatus ?? null);
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) return;
    model.resetPaths(paths);
  }, [model, pathsKey]);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    model.setGitStatus(options.gitStatus ?? []);
  }, [model, statusKey]);
  return <FileTree model={model} />;
}

export function FileTreeView({
  id,
  paths,
  gitStatus,
  onSelectionChange,
}: {
  id: string;
  paths: string[];
  gitStatus?: GitEntry[];
  onSelectionChange?: (paths: string[]) => void;
}) {
  const mod = useTreesModule();
  if (!mod) return <div className="tree-loading" />;
  const status: GitStatusEntry[] | undefined = gitStatus?.map((entry) => ({
    path: entry.path,
    status: entry.status as GitStatus,
  }));
  return (
    <TreeInner
      mod={mod}
      options={{
        id,
        paths,
        density: "compact",
        ...(status ? { gitStatus: status } : {}),
        ...(onSelectionChange
          ? {
              onSelectionChange: (selected: readonly string[]) => {
                onSelectionChange([...selected]);
              },
            }
          : {}),
      }}
    />
  );
}

export type FilePreview = {
  content?: string;
  binary?: boolean;
  truncated?: boolean;
  size?: number;
};

export function FilesPane({
  paths,
  loading,
  readFile,
  rootLabel = "/",
  dark,
}: {
  paths: string[];
  loading?: boolean;
  readFile?: (path: string) => Promise<FilePreview | null>;
  rootLabel?: string;
  dark?: boolean;
}) {
  const [selected, setSelected] = useState("");
  const [preview, setPreview] = useState<FilePreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const isFile = selected !== "" && paths.includes(selected);
  useEffect(() => {
    if (!isFile || !readFile) {
      setPreview(null);
      setPreviewLoading(false);
      return;
    }
    let alive = true;
    setPreviewLoading(true);
    void readFile(selected)
      .then((next) => {
        if (alive) {
          setPreview(next);
          setPreviewLoading(false);
        }
      })
      .catch(() => {
        if (alive) {
          setPreview(null);
          setPreviewLoading(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [isFile, readFile, selected]);
  if (loading) {
    return (
      <div className="pane-pad empty">
        <p className="tree-loading">Loading files…</p>
      </div>
    );
  }
  if (paths.length === 0) {
    return (
      <div className="pane-pad empty">
        <IconTree />
        <p>No files in this session.</p>
      </div>
    );
  }
  const bytes = preview?.size;
  return (
    <div className="files-split">
      <section className="gsec files-tree">
        <header className="gsec-head">
          <h3>Filesystem</h3>
          <span className="gsec-sub">
            <code>{rootLabel}</code> · {paths.length} files
          </span>
        </header>
        <div className="gsec-body tree-body">
          <FileTreeView
            id="files"
            paths={paths}
            onSelectionChange={(next) => {
              const last = next[next.length - 1];
              if (last) setSelected(last);
            }}
          />
        </div>
      </section>
      <div
        className="splitter-h"
        role="separator"
        aria-label="Resize file preview"
      />
      <section className="gsec files-preview">
        <header className="gsec-head">
          <h3>{selected || "Preview"}</h3>
          <span className="gsec-sub">
            {preview?.binary
              ? "binary"
              : bytes !== undefined
                ? `${bytes} bytes`
                : ""}
            {preview?.truncated ? " · truncated" : ""}
          </span>
        </header>
        <div className="gsec-body files-preview-body">
          {!selected ? (
            <p className="git-empty">Select a file to preview it.</p>
          ) : !isFile ? (
            <p className="git-empty">Directory selected.</p>
          ) : previewLoading ? (
            <p className="git-empty">Loading preview…</p>
          ) : preview === null ? (
            <p className="git-empty">Could not read this file.</p>
          ) : preview.binary ? (
            <p className="git-empty">Binary file — no text preview.</p>
          ) : (
            <CodeBlock
              code={preview.content ?? ""}
              name={selected}
              dark={dark}
              lineNumbers
              className="files-code"
            />
          )}
        </div>
      </section>
    </div>
  );
}

export function GitPane({
  paths,
  git,
  diffs,
  baseHref,
  dark,
}: {
  paths: string[];
  git: GitEntry[];
  diffs: FileDiff[];
  baseHref?: string;
  dark: boolean;
}) {
  const [sel, setSel] = useState<string>(git[0]?.path ?? "");
  const [topOpen, setTopOpen] = useState(true);
  const [botOpen, setBotOpen] = useState(true);
  const diff = diffs.find((d) => d.name === sel);
  const entry = git.find((g) => g.path === sel);
  const stat = diff ? diffStat(diff.old, diff.new) : null;
  return (
    <div className="git-split">
      <section className="gsec" data-open={topOpen}>
        <header className="gsec-head">
          <button
            className="fold"
            onClick={() => setTopOpen((open) => !open)}
            aria-expanded={topOpen}
            aria-label="Toggle changed files"
          >
            <IconChevron class={`chev ${topOpen ? "open" : ""}`} />
          </button>
          <h3>Changed files</h3>
          <span className="gsec-sub">
            {git.length} vs{" "}
            {baseHref ? (
              <a href={baseHref} target="_blank" rel="noreferrer">
                <code>HEAD</code>
              </a>
            ) : (
              <code>HEAD</code>
            )}
          </span>
        </header>
        {topOpen ? (
          <div
            className="gsec-body tree-body"
            style={{ height: 190, flex: "none" }}
          >
            <FileTreeView
              id="git"
              paths={paths}
              gitStatus={git}
              onSelectionChange={(selected) => {
                const last = selected[selected.length - 1];
                if (last) setSel(last);
              }}
            />
          </div>
        ) : null}
      </section>
      {topOpen && botOpen ? (
        <div
          className="splitter-h"
          role="separator"
          aria-label="Resize git panes"
        />
      ) : null}
      <section className="gsec" data-open={botOpen} style={{ flex: 1 }}>
        <header className="gsec-head">
          <button
            className="fold"
            onClick={() => setBotOpen((open) => !open)}
            aria-expanded={botOpen}
            aria-label="Toggle diff"
          >
            <IconChevron class={`chev ${botOpen ? "open" : ""}`} />
          </button>
          <h3>{sel}</h3>
          <span className="gsec-sub">
            {entry ? entry.status : ""}
            {stat ? ` · +${stat.adds} −${stat.dels}` : ""}
          </span>
        </header>
        {botOpen ? (
          <div className="gsec-body">
            {diff ? (
              <DiffView
                name={diff.name}
                oldText={diff.old}
                newText={diff.new}
                dark={dark}
                layout="unified"
                hideHeader
              />
            ) : (
              <p className="git-empty">
                {entry?.status === "untracked"
                  ? "Untracked file — no diff yet."
                  : "No changes to show."}
              </p>
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}

function diffStat(
  oldText: string,
  newText: string,
): { adds: number; dels: number } {
  const counts = new Map<string, number>();
  for (const line of oldText.split("\n")) {
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  let adds = 0;
  for (const line of newText.split("\n")) {
    const count = counts.get(line) ?? 0;
    if (count > 0) counts.set(line, count - 1);
    else adds += 1;
  }
  let dels = 0;
  for (const count of counts.values()) dels += count;
  return { adds, dels };
}

export function Ext({
  href,
  children,
}: {
  href?: string;
  children: ReactNode;
}) {
  if (!href) return <span className="ext">{children}</span>;
  return (
    <a className="ext" href={href} target="_blank" rel="noreferrer">
      <span className="ext-t">{children}</span>
      <IconExternal class="ext-ic" />
    </a>
  );
}
