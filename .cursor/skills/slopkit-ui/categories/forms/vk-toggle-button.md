# vk-toggle-button

forms · `packages/components/forms/vk-toggle-button.js`

Toggle button with on/off pressed state.

## attrs
pressed: bool
variant: ghost|secondary|subtle = ghost
size: sm|md|lg = md
icon: bool — Square icon-only padding
disabled: bool
label-on: string — Accessible label when pressed (icon-only)
label-off: string — Accessible label when not pressed (icon-only)

## slots
default — Label or icon content

## events
vk-change — { pressed: boolean }

## example

<vk-toggle-button pressed label-off="Pin" label-on="Unpin"><vk-icon name="pin" size="18"></vk-icon></vk-toggle-button>

## mentions

src · bundle · docs(api,example,live,variants) · skill
