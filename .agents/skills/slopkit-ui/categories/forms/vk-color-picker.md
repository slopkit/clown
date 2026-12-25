# vk-color-picker

forms · `packages/components/forms/vk-color-picker.js`

Color picker with a saturation/value field, hue slider, and hex entry in a popover.

## attrs
value: string — — hex color (e.g. #3b82f6)
disabled: bool
size: sm|md|lg
show-value: bool — — show the hex value next to the swatch
swatches: string — — comma-separated preset hex colors

## events
vk-input — { value: string } — fires continuously while dragging
vk-change — { value: string } — fires when a color is committed

## example

<vk-color-picker value="#6d28d9" show-value></vk-color-picker>

## mentions

src · bundle · docs(api,example,live) · skill
