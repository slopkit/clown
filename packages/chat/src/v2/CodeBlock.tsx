import { DiffBoundary, useDiffsModule } from "./Diff.tsx";

export type CodeBlockProps = {
  code: string;
  /** Filename used to infer the language, e.g. `src/app.ts`. */
  name?: string;
  /** Explicit language; overrides the filename inference. */
  lang?: string;
  dark?: boolean;
  lineNumbers?: boolean;
  className?: string;
};

/**
 * A syntax-highlighted, read-only code block backed by the same Shiki build the
 * diff views use. Falls back to a plain `<pre>` until the module loads.
 */
export function CodeBlock({
  code,
  name,
  lang,
  dark,
  lineNumbers = false,
  className,
}: CodeBlockProps) {
  const mod = useDiffsModule();
  const fallback = <pre className="code-fallback">{code}</pre>;
  if (!mod) {
    return (
      <div className={className ? `codewrap ${className}` : "codewrap"}>
        {fallback}
      </div>
    );
  }
  const File = mod.File;
  return (
    <div className={className ? `codewrap ${className}` : "codewrap"}>
      <DiffBoundary fallback={fallback}>
        <File
          key={dark ? "dark" : "light"}
          disableWorkerPool
          file={{ name: name || "snippet.txt", contents: code, ...(lang ? { lang } : {}) }}
          options={{
            themeType: dark ? "dark" : "light",
            theme: dark ? "pierre-dark" : "pierre-light",
            overflow: "wrap",
            disableFileHeader: true,
            disableLineNumbers: !lineNumbers,
          }}
        />
      </DiffBoundary>
    </div>
  );
}
