# vk-score

forms · `packages/components/forms/vk-score.js`

Up/down score for a comment: up button, score, down button. At most one is pressed; pressing the pressed one revokes it; the down state uses the danger colour. Server-rendered first: put two native `<button name="score">` in light DOM with `slot="up"` / `slot="down"` inside your `<form method="post">`, so it posts with JS off. Recommended values: render the pressed button with the revoke value (`value="none"`) and the other with its direction (`up` / `down`), and `aria-pressed` on each. With JS, a click fires a cancellable `vk-score` first; `preventDefault()` stops the post and updates the score optimistically so you can `fetch()` instead.

## attrs
score: num = 0 — Current score (can be negative)
value: up|down — The viewer's vote; absent when none (read from the buttons' aria-pressed if not set)
label: string — Accessible name of the group, default "Comment score" (the score is appended)
label-up: string — Accessible name of the up button (else its aria-label or text, else "Vote up")
label-down: string — Accessible name of the down button (else its aria-label or text, else "Vote down")
disabled: bool — Not pressable (e.g. your own comment)

## slots
up — Native `<button name="score" value="up|none" aria-pressed>`
down — Native `<button name="score" value="down|none" aria-pressed>`

## events
vk-score — { value: "up"|"down"|null, score: number } — cancellable, fired before the form submits; preventDefault() keeps the page and updates optimistically

## example

<form method="post" action="/comments/5/score"><vk-score score="14" value="up"><button slot="up" name="score" value="none" aria-pressed="true">Vote up</button><button slot="down" name="score" value="down" aria-pressed="false">Vote down</button></vk-score></form>

## mentions

src · bundle · docs(api,example,live,variants) · skill
