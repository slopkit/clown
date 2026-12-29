# vk-output

feedback · `packages/components/feedback/vk-output.js`

What a program writes, as it writes it: ANSI colours, progress bars that redraw their line, and a view that stays at the end until the reader scrolls up. Give it pieces with `write(string | Uint8Array)`; `clear()` starts again and `scrollToEnd()` goes back to the end.

## attrs
label: string = Output — Accessible name
max-lines: num = 5000 — Lines to keep; older ones are dropped
empty: string — What to say while there is no output

## slots
default — Text to start with, for output that is already there
note — A line under the output, such as the state of the connection
actions — Links or buttons at the end of that line

## events
vk-follow — { following: boolean } the reader left the end, or came back to it

## example

<vk-output label="Build" empty="It has written nothing yet."></vk-output>

## mentions

src · bundle · docs(api,example,live,init:output) · skill
