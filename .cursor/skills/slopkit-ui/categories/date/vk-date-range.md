# vk-date-range

date · `packages/components/date/vk-date-range.js`

Range picker built on vk-calendar — click start, then end.

## attrs
start: string — ISO start date (YYYY-MM-DD)
end: string — ISO end date (YYYY-MM-DD)
label: string
min: string — Earliest selectable date
max: string — Latest selectable date

## slots
default — Main content

## events
vk-change — { start: string, end: string }

## example

<vk-date-range label="Period" start="2026-01-01" end="2026-06-30"></vk-date-range>

## mentions

src · bundle · docs(api,example,live) · docs-md · skill
