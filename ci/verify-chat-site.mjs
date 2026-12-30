#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const required = [
  "public/chat/elements.js",
  "public/chat/cards.js",
  "public/chat/chat.css",
  "public/chat/model.js",
  "public/chat/transport.js",
  "public/chat/elements/chat-transcript.js",
  "public/chat/index.html",
];

let ok = true;
for (const rel of required) {
  if (!existsSync(join(root, rel))) {
    console.error(`missing: ${rel}`);
    ok = false;
  }
}
// The base <slopkit-chat> element is defined in a shared code-split chunk
// that elements.js imports, so scan the whole served chat bundle rather than
// the entry re-export alone. Recurse into subdirectories (element entry points
// live under elements/) and require the exact tag to reach a define call, so a
// relocated chunk does not false-negative and a stray doc string does not
// false-positive.
const chatDir = join(root, "public/chat");
const bundle = existsSync(chatDir)
  ? readdirSync(chatDir, { recursive: true })
      .filter((f) => f.endsWith(".js"))
      .map((f) => readFileSync(join(chatDir, f), "utf8"))
      .join("\n")
  : "";

const hasDefineHelper = /customElements\.define\(/.test(bundle);
const tagVar = bundle.match(
  /([A-Za-z_$][\w$]*)\s*=\s*["'`]slopkit-chat["'`]/,
)?.[1];
const tagReachesDefineCall =
  /\(\s*["'`]slopkit-chat["'`]\s*,/.test(bundle) ||
  (tagVar !== undefined &&
    new RegExp(`(?:^|[^\\w$])${tagVar}\\s*,`).test(bundle));

if (!hasDefineHelper || !tagReachesDefineCall) {
  console.error("chat artifact does not register slopkit-chat");
  ok = false;
}
if (!ok) process.exit(1);
console.log("chat site artifact OK");
