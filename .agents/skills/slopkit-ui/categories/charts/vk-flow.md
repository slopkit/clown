# vk-flow

charts · `packages/components/charts/vk-flow.js`

The steps of a process as a graph with the state of each one, for pipelines and workflows. It lays the steps out itself, left to right or top to bottom, whichever keeps the text readable. Drag to move, ctrl or cmd with the wheel or a pinch to zoom. `nodes` and `edges` are also properties that take arrays.

## attrs
nodes: string — JSON [{ id, name, state: done|active|waiting|queued|todo|skipped, detail, short, who: { name, face, picture } }]. `detail` is the second line, by default the state in words; `short` replaces it where there is little room. `face` is a seed for a generated agent face. A node without a state is drawn plain
edges: string — JSON [{ from, to, label, short, back }]. `back` returns to an earlier step and is drawn dashed around the outside; `short` replaces the label where there is little room
controls: bool — Buttons to zoom and to fit
selectable: bool — Nodes are buttons
selected: string — Id of the selected node
grow: bool — Take the height the steps need instead of filling a box
label: string = Steps — Accessible name

## events
vk-select — { id: string }

## example

<vk-flow grow nodes='[{"id":"build","name":"Build","state":"done"},{"id":"test","name":"Test","state":"active"},{"id":"land","name":"Land","state":"todo"}]' edges='[{"from":"build","to":"test"},{"from":"test","to":"build","back":true,"label":"again"},{"from":"test","to":"land"}]'></vk-flow>

## mentions

src · bundle · docs(api,example,live,variants) · skill
