# Forms Components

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
