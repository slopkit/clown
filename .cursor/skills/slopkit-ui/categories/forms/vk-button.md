# vk-button

forms · `packages/components/forms/vk-button.js`

Primary action button with variants and sizes. `href` renders a link; `type="submit"` submits the enclosing form with `name`/`value` as the submitter. Server-rendered forms that must work without JS: slot a native `<button>` or `<a>`.

## attrs
variant: primary|secondary|subtle|ghost|danger = primary
size: sm|md|lg = md
type: button|submit|reset = button
href: string — Render as a link with button styling
target: string — Link target (with href)
rel: string — Link rel (with href)
download: string — Link download (with href)
name: string — Submitter name sent with the form (type=submit)
value: string — Submitter value sent with the form (type=submit)
form: string — Id of the form to submit when not nested in it
formaction: string
formmethod: string
formnovalidate: bool
disabled: bool
loading: bool — Shows spinner and disables
block: bool — Full width
icon: bool

## slots
default — Label content, or a native `<button>` / `<a>` (no-JS path)

## example

<vk-button variant="primary">Save</vk-button> <vk-button href="/docs" variant="secondary">Docs</vk-button> <form method="post"><vk-button type="submit" name="intent" value="publish">Publish</vk-button></form> <vk-button variant="primary"><button type="submit" name="intent" value="draft">Save draft</button></vk-button>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
