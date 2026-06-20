# Editor Components

## vk-editable

Inline editing component. Click to edit, blur or click save to confirm.

```html
<vk-editable value="Click to edit me"></vk-editable>
```

### Attributes

| Attribute | Description |
|---|---|
| `editing` | Toggle edit mode |
| `value` | Current text value |

### Events

| Event | Detail | Description |
|---|---|---|
| `vk-edit-start` | — | User enters edit mode |
| `vk-save` | `{ value }` | Content saved |
| `vk-cancel` | — | Edit cancelled |

### JavaScript API

```js
const el = document.querySelector('vk-editable');
el.value = 'New content';
el.editing = true; // programmatically enter edit mode
```
