# vk-navbar

navigation · `packages/components/navigation/vk-navbar.js`

Top navigation bar: brand, page links with the current one underlined, an actions area, and a menu button on narrow widths.

## attrs
brand-href: string = / — Link wrapped around the brand slot (skipped when the brand is itself an <a>)
sticky: bool — Stick to the top of the viewport while scrolling
label: string = Main — Accessible name of the link list (<nav aria-label>)
mobile-open: bool — Narrow widths: show the link list as a panel under the bar (set by the menu button)

## slots
brand — Logo / brand (an <a href> here is used as the brand link)
default — Page links: <a href>, mark the current page with aria-current="page"
actions — End of the bar, always visible: sign-in button, account avatar

## events
vk-toggle — { open: boolean } when the menu button opens or closes the panel

## example

<vk-navbar sticky> <a slot="brand" href="/">App</a> <a href="/" aria-current="page">Home</a> <a href="/docs">Docs</a> <vk-button slot="actions" size="sm"><a href="/sign-in">Sign in</a></vk-button> </vk-navbar>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
