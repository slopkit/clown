#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const required = [
  "public/chat/elements.js",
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
// The base <slopkit-chat> element is defined in a shared chunk that
// elements.js imports, so check the whole served chat bundle rather than
// the entry re-export alone.
const chatDir = join(root, "public/chat");
const registers =
  existsSync(chatDir) &&
  readdirSync(chatDir)
    .filter((f) => f.endsWith(".js"))
    .some((f) =>
      /["']slopkit-chat["']/.test(readFileSync(join(chatDir, f), "utf8")),
    );
if (!registers) {
  console.error("chat artifact does not register slopkit-chat");
  ok = false;
}
if (!ok) process.exit(1);
console.log("chat site artifact OK");
