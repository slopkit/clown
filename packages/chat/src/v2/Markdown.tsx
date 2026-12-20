import MarkdownIt from "markdown-it";
import { useMemo } from "react";

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  typographer: false,
});

const renderLinkOpen = md.renderer.rules.link_open;
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet("target", "_blank");
  tokens[idx].attrSet("rel", "noopener noreferrer");
  return renderLinkOpen
    ? renderLinkOpen(tokens, idx, options, env, self)
    : self.renderToken(tokens, idx, options);
};

/**
 * GitLab task lists: an item that starts with `[ ]` or `[x]` gets a read-only
 * checkbox instead of the literal brackets.
 */
function taskLists(html: string): string {
  return html.replace(
    /<li>(<p>)?\[([ xX])\]\s/g,
    (_match, paragraph: string | undefined, mark: string) =>
      `<li class="task">${paragraph ?? ""}<input type="checkbox" disabled${mark === " " ? "" : " checked"}> `,
  );
}

/** Renders a markdown string to React-safe HTML. Raw HTML is escaped. */
export function Markdown({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const html = useMemo(() => taskLists(md.render(text)), [text]);
  return (
    <div
      className={className ? `md ${className}` : "md"}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
