# vk-vote

forms · `packages/components/forms/vk-vote.js`

Upvote for a suggestion: an arrow stacked over the vote count. Four states: not voted, voted (filled, `aria-pressed="true"`), closed (dashed, lock, not pressable) and guest (a link, e.g. to Sign in). Server-rendered first: slot a native `<button name="vote" value="up">` inside your `<form method="post">` (or an `<a href>` for guests) and it posts or navigates with JS off. With JS, clicking fires a cancellable `vk-vote` before the form submits; call `preventDefault()` to stop the post, and the element toggles optimistically (pressed + count) so you can `fetch()` instead. Set `voted` / `count` back if the request fails. The button's accessible name is `label` plus the count ("Vote for X, 37 votes").

## attrs
count: num = 0 — Vote count (falls back to the slotted control's text)
voted: bool — The viewer has voted (filled, aria-pressed=true)
closed: bool — Voting closed: dashed, lock icon, not pressable, count still shown
href: string — Guest mode without a slotted control: render a link (e.g. to Sign in) instead of a button
size: md|lg = md — lg for the Suggestion page; lays out as a row on a phone
label: string = Vote — Accessible name before the count, e.g. "Vote for Dark theme"

## slots
default — Native `<button name="vote" value="up">` (inside a form) or `<a href>` for guests; its text is the no-JS count

## events
vk-vote — { voted: boolean, count: number } — cancellable, fired before the form submits; preventDefault() keeps the page and toggles optimistically

## example

<form method="post" action="/suggestions/12/vote"><vk-vote count="37" label="Vote for Dark theme"><button name="vote" value="up" aria-pressed="false">37</button></vk-vote></form>

## mentions

src · bundle · docs(api,example,live,variants) · skill
