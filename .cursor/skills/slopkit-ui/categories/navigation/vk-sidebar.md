# vk-sidebar

navigation · `packages/components/navigation/vk-sidebar.js`

Side navigation: a list of links with the current one marked, collapsible to a rail, and a horizontal scrolling strip on a phone.

## attrs
heading: string — Small heading above the links (hidden in the phone strip); also names the nav
label: string — Accessible name of the nav when there is no heading (default "Sidebar")
collapsible: bool — Show the collapse button in the header
collapsed: bool — Narrow icon rail
strip: sidebar|lg|md|sm|xs|none = sidebar — Below this --vk-breakpoint-* the list becomes a horizontal scrolling strip; none keeps it vertical

## slots
default — Links: <a href>, mark the current one with aria-current="page"; <h3> and <hr> group them. For the collapsed rail, lead each link with a vk-icon and wrap its text in a <span> (hidden in the rail)
brand — Logo / title in the header

## events
vk-toggle — { collapsed: boolean }

## example

<vk-sidebar heading="Rooms"> <a href="?room=community">#community</a> <a href="?room=pot" aria-current="page">#pot</a> <a href="?room=rig">#rig</a> </vk-sidebar>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
