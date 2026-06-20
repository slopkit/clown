# vk-audio

media · `packages/components/media/vk-audio.js`

Audio player with segment playback and native controls.

## attrs
src: string — Audio source URL
segments: string — JSON array of { id, start, end, label }
label: string — Player title

## events
vk-segment-play — { id, start, end }
vk-play
vk-pause

## example

<vk-audio src="/audio.mp3" segments='[{"id":"a","start":0,"end":30,"label":"Intro"}]' label="Recording"></vk-audio>

## mentions

src · bundle · docs(api,example,live) · skill
