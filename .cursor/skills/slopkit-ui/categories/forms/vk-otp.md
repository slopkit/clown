# vk-otp

forms · `packages/components/forms/vk-otp.js`

One-time code entry (e.g. a 6-digit email verification code) drawn as cells over a single real input, so autofill (`autocomplete="one-time-code"`) and pasting the whole code work. Server-rendered forms: slot a native `<input>`; without one the element is form-associated.

## attrs
label: string
length: num = 6 — Number of characters
mode: numeric|alphanumeric = numeric — Characters kept on input/paste
name: string — Form field name (form-associated mode)
value: string
hint: string
error: string — Error message (sets invalid state)
required: bool
disabled: bool
autofocus: bool
auto-submit: bool — Submit the enclosing form once the code is complete

## slots
default — Optional native `<input autocomplete="one-time-code" inputmode="numeric">` (primary path for server-rendered forms)
label — Optional `<label>` (otherwise generated from `label`)

## events
vk-input — { value: string }
vk-complete — { value: string } — all cells filled

## example

<vk-otp label="Verification code" hint="We sent a 6-digit code to your email"><input name="code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></vk-otp>

## mentions

src · bundle · docs(api,example,live,variants) · skill
