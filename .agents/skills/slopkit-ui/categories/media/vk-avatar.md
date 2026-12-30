# vk-avatar

media · `packages/components/media/vk-avatar.js`

Avatar of a person or an agent, from an image, initials or a generated face, with an optional status.

## attrs
src: string
initials: string
face: string — Seed for a generated face, such as the name of an agent: the same seed always gives the same face. Goes well with `square`
size: sm|md|lg
square: bool
status: online|away|offline|busy
alt: string = avatar — Image alt text

## slots
default — Main content

## example

<vk-avatar initials="AB" status="online"></vk-avatar>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
