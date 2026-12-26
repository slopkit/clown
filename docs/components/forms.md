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

### File uploads

```html
<vk-file-input variant="inline" accept="image/*" multiple label="Drop images here or">
  <input type="file" name="images" accept="image/*" multiple>
</vk-file-input>
```

The slotted input posts with the form (use `enctype="multipart/form-data"`).
Selected files show as rows: name, size, progress, done or error, remove.
With `upload-url` the component uploads each file itself (multipart POST,
field `upload-field`, expects JSON `{"url": "…"}`) and clears the input so the
form does not post the files again. A cancelable `vk-upload` event fires
first with `{ file, reject(message), respondWith(promise), progress(percent),
signal }`, so the page can refuse a file or upload it its own way. To drive
the rows yourself, cancel `vk-change` and call `addFile(file, { state,
progress })`, `setProgress(id, percent)`, `setFileState(id, 'done' |
'error', message)` and `removeFile(id)`.

### Votes and scores

```html
<!-- Suggestion upvote: the button's text is the no-JS count -->
<form method="post" action="/suggestions/12/vote">
  <vk-vote count="37" label="Vote for Dark theme">
    <button name="vote" value="up" aria-pressed="false">37</button>
  </vk-vote>
</form>

<!-- Guest: a link to Sign in; closed: a disabled button -->
<vk-vote count="26" label="Sign in to vote for Dark theme"><a href="/sign-in">26</a></vk-vote>
<vk-vote count="33" closed label="Vote for Pull origins"><button disabled>33</button></vk-vote>

<!-- Comment score: the pressed button posts the revoke value -->
<form method="post" action="/comments/5/score">
  <vk-score score="14" value="up">
    <button slot="up" name="score" value="none" aria-pressed="true">Vote up</button>
    <button slot="down" name="score" value="down" aria-pressed="false">Vote down</button>
  </vk-score>
</form>
```

With JS off the buttons post `vote=up` / `score=none` and the server
re-renders. With JS, `vk-vote` (`{ voted, count }`) and `vk-score`
(`{ value: "up"|"down"|null, score }`) fire first and are cancellable: call
`preventDefault()` to keep the page, and the element updates optimistically
so you can `fetch()` instead (set `voted` / `count` or `value` / `score` back
if the request fails). Render the voted button with your "remove" value
(e.g. `value="remove"`), since the button posts whatever value the server
rendered.

### Multi-select chips and pickers

```html
<!-- Every chosen chip posts: project=pot&project=analytics -->
<vk-chip-select label="Projects" hint="Pick every Project it changes." max="3">
  <label><input type="checkbox" name="project" value="clown"> Clown</label>
  <label><input type="checkbox" name="project" value="pot" checked> Pot</label>
  <label><input type="checkbox" name="project" value="analytics" checked> Analytics</label>
</vk-chip-select>

<!-- Inline duplicate picker; the radios are the no-JS fallback -->
<vk-combobox inline filter="remote" label="Original suggestion" placeholder="Search suggestions…">
  <label><input type="radio" name="duplicate_of" value="4" checked> <span data-meta>#4</span> Attach a Roast review to a line</label>
  <label><input type="radio" name="duplicate_of" value="16"> <span data-meta>#16</span> Show Roast review comments in GitLab</label>
</vk-combobox>
```

With JS off the checkboxes and radios post as they are. Once defined,
`vk-chip-select` keeps the native checkboxes (focus, Space, validation),
while `vk-combobox` reads the radios (or a `<select>`'s options, with
`data-meta`) as its options, disables them and posts its own value under the
same name. In `filter="remote"` mode listen to `vk-search` (`{ value }`) and
set `options` to JSON `[{ value, meta, label }]`; the chosen option stays in
the list while results change.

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

### Email sign-up

```html
<vk-subscribe heading="Get the next one by email" from-name="Wito" from-address="wito@example.com"
              note="You confirm by email first.">
  <img slot="figure" src="portrait.png" alt="">
</vk-subscribe>

<script type="module">
  import '@slopkit/forms/vk-subscribe.js';
  const form = document.querySelector('vk-subscribe');
  form.addEventListener('vk-submit', async (e) => {
    form.status = 'pending';
    const res = await send('/subscribe', e.detail); // { email, frequency, website }
    form.status = res.ok ? 'sent' : 'idle';
    if (!res.ok) form.error = 'That did not go through. Try again in a minute.';
  });
</script>
```

`vk-subscribe` checks the address itself and never sends a request. Set
`status` and `error` from your response. "Use another address" goes back to the
form on its own and emits `vk-reset`. `website` is a trap field that people
never see: when it is filled, drop the request but answer as usual.
`variant="plain"` is the compact version, and `frequency` adds a Right away /
Once a day choice.
