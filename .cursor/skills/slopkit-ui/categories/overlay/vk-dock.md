# vk-dock

overlay · `packages/components/overlay/vk-dock.js`

Viewport-docked panel with push/overlay modes, resize, and pin toggle.

## attrs
open: bool
pinned: bool = true — on wide viewports
unpinned: bool — — explicit unpinned state (overrides default)
placement: left|right = right
width: num = 400 — — panel width in px
mode: push|overlay — — auto-derived from pinned + breakpoint when omitted
breakpoint: num = --vk-breakpoint-lg — (1024)
push-target: string = document — — CSS selector for push reflow target
resizable: bool = true
min-width: num = 280
max-width: num = 640
storage-key: string — — persist width + pinned in sessionStorage
dismissible: bool = true — — backdrop click closes in overlay mode

## slots
tab — Collapsed edge trigger when closed
header
default — Body
footer

## events
vk-open — {}
vk-close — {}
vk-pin — {}
vk-unpin — {}
vk-resize — { width: number }
vk-push-change — { active: boolean, width: number }

## example

<vk-dock open pinned placement="right" width="400"><div slot="header">Panel</div><p>Body</p></vk-dock>

## mentions

src · bundle · docs(api,example,live,variants) · skill
