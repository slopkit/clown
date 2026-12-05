# Forms Components

## Server-rendered forms (primary path)

`vk-input`, `vk-textarea`, `vk-select`, `vk-checkbox`, `vk-otp` and `vk-button`
accept a **native control as a light-DOM child**. The component styles and
labels it but never moves it, so:

- a plain `<form method="post">` posts it **with or without JavaScript**;
- password managers and autofill see the real `<input autocomplete="…">`;
- before the element is defined (or with JS off), `slopkit-ui.css` shows the
  native control with on-brand fallback styles instead of hiding it.

```html
<form method="post" action="/sign-in">
  <vk-input label="Email" hint="Use your work address">
    <input name="email" type="email" autocomplete="email" required>
  </vk-input>
  <vk-input label="Password">
    <input name="password" type="password" autocomplete="current-password" required>
  </vk-input>
  <vk-select label="Country">
    <select name="country" autocomplete="country"><option value="pl">Poland</option></select>
  </vk-select>
  <vk-textarea label="About you"><textarea name="bio" maxlength="280"></textarea></vk-textarea>
  <vk-checkbox><input type="checkbox" name="remember" value="1"> Keep me signed in</vk-checkbox>
  <vk-button variant="primary"><button type="submit" name="intent" value="sign-in">Sign in</button></vk-button>
</form>
```

Wiring done for you once defined: a light-DOM `<label for>` from `label`
(or your own `<label>` child, which wins and keeps the field labelled even
with JS off), the `hint` / `error` text referenced by `aria-describedby`,
`aria-invalid` when `error` is set, and host `disabled` / `required` copied
down. Put `name`, `type`, `autocomplete`, `required`, `pattern`, … on the
native element.

**Without a slotted control** each of these is form-associated
(`ElementInternals`): set `name` (and `autocomplete`, `minlength`,
`maxlength`, `pattern`, `inputmode`, `autofocus` where they apply) on the
`vk-*` element. It submits, validates (`checkValidity()`, `:invalid`),
resets, restores and honours `<fieldset disabled>`, but needs JS and is
invisible to password managers — use it for client-side apps.

### vk-button in forms

- `type="submit"` with `name` / `value` submits the enclosing form with that
  pair, through a hidden native submitter: `event.submitter`, `formaction`,
  `formmethod`, `formnovalidate` and Enter-to-submit all behave natively.
- `href` renders a link styled as a button (`target`, `rel`, `download`).
- Wrap a native `<button>` or `<a>` to keep the action working with JS off.

### Verification codes

```html
<vk-otp label="Verification code" hint="We emailed you a 6-digit code" auto-submit>
  <input name="code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required>
</vk-otp>
```

One real input sits under the cells, so SMS/email autofill and pasting the
whole code work; non-digits are dropped, `vk-complete` fires with the full
code and `auto-submit` submits the form.

## vk-button

Button with variants, sizes, and loading state.

```html
<vk-button variant="primary">Submit</vk-button>
<vk-button variant="ghost" size="sm">Cancel</vk-button>
<vk-button loading>Processing...</vk-button>
```

| Attribute | Values | Description |
|---|---|---|
| `variant` | `primary`, `secondary`, `ghost`, `danger` | Visual style |
| `size` | `sm`, `md`, `lg` | Size |
| `disabled` | — | Disabled state |
| `loading` | — | Shows spinner, disables |

## vk-input

Text input with label, validation, prefix/suffix slots.

```html
<vk-input label="Email" type="email" placeholder="user@example.com" hint="We'll never share your email"></vk-input>
<vk-input error label="Password" type="password" hint="At least 8 characters"></vk-input>
<vk-input>
  <span slot="prefix">https://</span>
</vk-input>
```

| Attribute | Values | Description |
|---|---|---|
| `label` | string | Input label |
| `type` | `text`, `email`, `password`, `number`, `url`, `tel` | Input type |
| `placeholder` | string | Placeholder text |
| `value` | string | Current value |
| `error` | — | Error state styling |
| `hint` | string | Helper text below input |
| `disabled` | — | Disabled state |
| `variant` | `outlined`, `filled` | Style variant |

Slots: `prefix`, `suffix`
Events: `vk-input` (on input), `vk-change` (on change)

## vk-select

Select dropdown with JSON or comma-separated options.

```html
<vk-select label="Country" value="US" options='[{"value":"US","label":"United States"},{"value":"CA","label":"Canada"}]'></vk-select>
<vk-select label="Simple" value="B" options="A, B, C"></vk-select>
```

| Attribute | Description |
|---|---|
| `label` | Select label |
| `value` | Current selected value |
| `options` | JSON array of `{value, label}` or comma-separated strings |
| `error` | Error state styling |
| `disabled` | Disabled state |

Events: `vk-change` with `{ value }` detail.

## vk-checkbox

Custom styled checkbox with checked/indeterminate states.

```html
<vk-checkbox checked>Accept terms</vk-checkbox>
<vk-checkbox indeterminate>Select all</vk-checkbox>
```

| Attribute | Description |
|---|---|
| `checked` | Checked state |
| `indeterminate` | Mixed state |
| `disabled` | Disabled state |

Events: `vk-change` with `{ checked }` detail.

## vk-radio

Radio button with name-based group behavior.

```html
<vk-radio name="color" value="red" checked>Red</vk-radio>
<vk-radio name="color" value="blue">Blue</vk-radio>
```

| Attribute | Description |
|---|---|
| `checked` | Selected state |
| `name` | Group name (auto-unselects siblings) |
| `value` | Value when selected |
| `disabled` | Disabled state |

Events: `vk-change` with `{ value }` detail.

## vk-switch

Toggle switch control.

```html
<vk-switch checked>Enable notifications</vk-switch>
<vk-switch size="sm">Small toggle</vk-switch>
```

| Attribute | Values | Description |
|---|---|---|
| `checked` | — | On/off state |
| `disabled` | — | Disabled state |
| `size` | `sm`, `md` | Size |

Events: `vk-change` with `{ checked }` detail.

## vk-form

Form wrapper with validation and data extraction.

```html
<vk-form id="myForm">
  <vk-input label="Name" name="username" required></vk-input>
  <vk-input label="Email" name="email" type="email" required></vk-input>
  <vk-button type="submit">Submit</vk-button>
</vk-form>
```

Events: `vk-submit` with `{ data }` detail (keyed by `name` attribute).
Events: `vk-error` with `{ errors }` detail.
