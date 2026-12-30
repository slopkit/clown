# vk-time-bar

data-display · `packages/components/data-display/vk-time-bar.js`

What happened over time, with a playhead: one thin strip, or a lane for each worker or step when it is dragged taller. The reader moves the playhead to look at an earlier moment, zooms with ctrl or cmd and the wheel or a pinch, and moves sideways with shift and the wheel. `lanes`, `spans`, `marks`, `start`, `end` and `at` are also properties that take arrays and milliseconds; set `formatClock(ms, seconds)` and `formatDay(ms)` to write times your own way.

## attrs
lanes: string — JSON [{ id, name }], top to bottom; a lane without spans is left out
spans: string — JSON [{ lane, from, to, state: active|queued|waiting, label, laneLabel, info, who: { name, face, picture } }]. No `to` means it still goes on. `label` can be a list from long to short, and the first that fits is drawn; `laneLabel` replaces it in the lanes. `info` is the sentence for the pointer and for screen readers. `face` is a seed for a generated agent face
marks: string — JSON [{ at, label, icon: branch|file|image|list|message|terminal|video }]
start: string — Beginning, as milliseconds or an ISO date; by default the first span
end: string — End, by default the end of the last span; move it on for something that still runs
at: string — Where the playhead is; without it, at the end
step: num = 60000 — Milliseconds that an arrow key moves; ten steps are the closest zoom
height: num = 36 — From 110 there are lanes
max-height: num = 420
label: string = Time — Accessible name
now-label: string = Now — What the end is called

## events
vk-seek — { at: number|null } null means the end
vk-resize — { height: number }

## example

<vk-time-bar start="2026-01-05T09:00Z" end="2026-01-05T10:00Z" lanes='[{"id":"build","name":"Build"}]' spans='[{"lane":"build","from":"2026-01-05T09:05Z","to":"2026-01-05T09:40Z","state":"active","label":"Build","info":"Build ran 35 min"}]'></vk-time-bar>

## mentions

src · bundle · docs(api,example,live,variants) · skill
