# vk-comment-form

communication · `packages/components/communication/vk-comment-form.js`

Comment composer for vk-comment-thread. Starts as one text field, shows name, email and the buttons once it has focus or text, then a step for the one-time code from the email. It checks the fields and emits events; you send the request and set `pending`, `step` and `errors`. The text is kept through errors, steps and attribute changes until `reset()`.

## attrs
mode: new|reply|edit = new — `reply` and `edit` open with the buttons and Cancel; `edit` asks for no name or email
step: write|code = write — Set `code` once the email with the one-time code is on its way
pending: bool — Your request is running: shows progress and ignores another submit
label: string — Label of the text field; defaults to "Add a comment", "Write a reply" or "Edit your comment"
submit-label: string — Defaults to "Post comment", "Post reply" or "Save changes"
author: string — Name of a known author; replaces the name and email fields and the GitHub button
github: bool — Shows "Post with GitHub"
maxlength: num = 10000 — Longer text is kept and reported as an error, never cut off
sent-to: string — Address named in the code step; defaults to the typed one

## events
vk-submit — { body: string, name: string, email: string, website: string }: the fields are valid; `name` and `email` are empty for a known author and in `edit`. A filled `website` is a bot: drop it, but answer as usual
vk-code — { code: string }: all six digits are in, or a full code is sent again
vk-provider — { provider: "github", body: string }: the text is valid
vk-back — {}: "Go back and edit" was used; the form is already back on `write`
vk-cancel — {}: Cancel was used in `reply` or `edit`; the text stays until you remove the form or call `reset()`

## example

<vk-comment-form github></vk-comment-form> <vk-comment-form mode="reply" author="Marta"></vk-comment-form>

## mentions

src · bundle · docs(api,example,live,variants,init:commentForm) · docs-md · skill
