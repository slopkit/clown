# vk-file-input

forms · `packages/components/forms/vk-file-input.js`

File picker over a real `<input type="file">`: a drag-and-drop zone, or a one-line `inline` strip. Selected files are listed as rows (name, size, progress, done or error, remove). Server-rendered forms: slot a native `<input type="file" name>` and it posts without JS. With `upload-url` it uploads each file itself (XHR, per-file progress; fires cancelable `vk-upload` first, see vk-markdown-editor). Otherwise drive the rows from JS: `addFile(file, {state, progress})` returns an id; `setProgress(id, percent)`, `setFileState(id, state, message)`, `removeFile(id)`, `clear()`, `browse()`; `files` and `entries` read the list. Cancel `vk-change` to take over listing yourself.

## attrs
variant: zone|inline = zone — `inline`: a one-line strip with the rows beside it
accept: string
multiple: bool
label: string — Prompt text in the zone
disabled: bool
upload-url: string — Upload each picked file here (multipart POST, expects JSON `{url}`)
upload-field: string = file — Multipart field name for `upload-url`

## slots
default — Optional native `<input type="file" name>` (posts with the form; primary path for server-rendered forms)

## events
vk-change — { files: File[], file: File } — cancelable: preventDefault() and the component neither lists nor uploads them
vk-upload — Cancelable, before each `upload-url` upload: { file, reject(message), respondWith(promise), progress(percent), signal }
vk-uploaded — { id: string, file: File, url: string, response: object }
vk-file-remove — { id: string, file: File, state: string } — the user removed a row (an in-flight upload is aborted)

## example

<vk-file-input accept=".json,.csv" label="Drop JSON or CSV"><input type="file" name="data" accept=".json,.csv"></vk-file-input>
<vk-file-input variant="inline" accept="image/*" multiple upload-url="/uploads" label="Drop images here or browse"></vk-file-input>

## mentions

src · bundle · docs(api,example,live,variants) · skill
