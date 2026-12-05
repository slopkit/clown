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

## vk-markdown-editor

Markdown field with Write/Preview tabs, a formatting toolbar (heading, bold,
italic, link, list, quote, code, image) and image uploads. The slotted
`<textarea name>` posts with the form; without JS it is a plain textarea.
Preview renders through `vk-markdown`, the same renderer the page uses to
show the saved text.

```html
<form method="post">
  <vk-markdown-editor label="Description" hint="Markdown. Images are uploaded to the hub." upload-url="/uploads">
    <textarea name="body" rows="10" required></textarea>
  </vk-markdown-editor>
</form>
```

Shortcuts: Ctrl/Cmd+B bold, +I italic, +K link, +E code. Arrow keys move
between the tabs and between the toolbar buttons.

### Uploads

Dropped, pasted or picked images get a placeholder `![Uploading name…]()` at
the caret and a progress row in the bottom strip. On success the placeholder
becomes `![name](url)`; on failure it is removed and the row shows the error.

Each image first fires a cancelable `vk-upload` event (bubbles, composed):

| Detail | Use |
|---|---|
| `file` | The `File` |
| `reject(message)` | Refuse it (e.g. over the hub's size limit); the row shows `message` |
| `respondWith(promise)` | Upload it yourself; resolve to `{ url }` or a URL string |
| `progress(percent)` | Report progress while handling it yourself |
| `signal` | `AbortSignal`, aborted when the user removes the row |

Unhandled, the editor POSTs `multipart/form-data` to `upload-url` with the
file in `upload-field` (default `file`) and expects a 2xx JSON `{"url": "…"}`.
A non-2xx JSON `error` or `message` is shown on the row. Set `uploads` instead
of `upload-url` when every upload goes through `respondWith`.

```js
editor.addEventListener('vk-upload', (e) => {
  if (e.detail.file.size > 5 * 1024 * 1024) e.detail.reject('Images must be 5 MB or smaller');
});
```

Put a submit button in `slot="actions"` for a comment composer.
