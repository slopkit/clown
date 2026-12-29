# vk-question

communication · `packages/components/communication/vk-question.js`

One question that waits for a person: what an agent or a process wants to know, the answers to choose from, and room for a note. The arrow keys move through the answers and Enter in the note sends. It only emits events; set `pending` while the answer is on its way. `options` is also a property that takes an array, and `reset()` forgets the choice and the note.

## attrs
heading: string — The question
options: string — JSON [{ value, label, detail, hint }]. `hint` follows the label in brackets, such as "recommended"
value: string — The chosen option. Set it to propose one
free: bool — A note alone is an answer too, and a choice can be taken back. Without options it always is
note-label: string — Name of the text field, by default "Add a note (optional)", or "Your answer" without options
submit-label: string = Answer
pending: bool — The answer is on its way
readonly: bool — The reader may see the question, but not answer it
quiet: bool — Waits for somebody else, so it does not stand out
label: string — Accessible name, by default the heading

## slots
lead — The coloured line at the top: who asks whom
default — What one has to know to answer
foot — Replaces the text field and the button when `readonly`

## events
vk-answer — { value: string, note: string } value is empty when the note is the answer
vk-change — { value: string }

## example

<vk-question heading="Which database?" value="postgres" options='[{"value":"postgres","label":"PostgreSQL","detail":"Runs here already.","hint":"recommended"},{"value":"sqlite","label":"SQLite"}]'><span slot="lead">The planner asks you</span></vk-question>

## mentions

src · bundle · docs(api,example,live,variants) · skill
