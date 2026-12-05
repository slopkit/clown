# vk-markdown-editor

editor · `packages/components/editor/vk-markdown-editor.js`

Markdown field with Write/Preview tabs, a formatting toolbar and image uploads. Slot a native `<textarea name>`: it posts with the form, and without JS it is a plain textarea. Preview renders through `vk-markdown`. Drop, paste or pick images: each fires a cancelable `vk-upload` ({ file, reject(message), respondWith(promise of {url} or url), progress(percent), signal }); unhandled, it POSTs multipart to `upload-url` (field `upload-field`) and expects JSON `{"url": "…"}`. A placeholder `![Uploading name…]()` holds the spot and becomes `![name](url)`; progress and errors show per file. Shortcuts: Ctrl/Cmd+B bold, +I italic, +K link, +E code.

## attrs
label: string
hint: string — Help line under the field
error: string — Error message (sets invalid state)
name: string — Field name when no textarea is slotted (one is generated)
value: string — Initial text when no textarea is slotted
placeholder: string — Placeholder when no textarea is slotted
rows: num = 8 — Rows when no textarea is slotted
upload-url: string — POST images here (multipart); enables uploads
upload-field: string = file — Multipart field name for the file
uploads: bool — Enable uploads without `upload-url` (handle `vk-upload` with respondWith)
accept: string = image/png,image/jpeg,image/gif,image/webp — Files that may be uploaded
upload-hint: string — Text in the upload strip (default "Drop or paste images, or browse")
mode: write|preview = write — Active tab
disabled: bool

## slots
default — Native `<textarea name>` (posts with the form)
label — Optional `<label>` (otherwise generated from `label`)
actions — Buttons at the end of the bottom strip (e.g. a submit button for a comment composer)
hint — Optional hint element (otherwise generated from `hint`)

## events
vk-upload — Cancelable, before each upload: { file, reject(message), respondWith(promise), progress(percent), signal }
vk-uploaded — { file: File, url: string, response: object }
vk-mode — { mode: 'write' | 'preview' }

## example

<vk-markdown-editor label="Description" hint="Markdown. Images are uploaded to the hub." upload-url="/uploads" upload-hint="Drop images here or paste them. PNG, JPEG or WebP, up to 5 MB. Or">
<textarea name="body" rows="10" required></textarea>
</vk-markdown-editor>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
