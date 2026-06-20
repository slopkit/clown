# Fieldset

## vk-fieldset

Form field group with legend, description, and error display.

```html
<vk-fieldset label="Contact Information" description="We'll never share your data.">
  <vk-input label="Email" type="email" required></vk-input>
  <vk-input label="Phone" type="tel"></vk-input>
</vk-fieldset>

<vk-fieldset label="Card Details" error="Card number is invalid">
  <vk-input label="Card Number" required></vk-input>
</vk-fieldset>
```

| Attribute | Description |
|---|---|
| `label` | Fieldset legend |
| `description` | Helper text below legend |
| `error` | Error message (also sets error styling) |
