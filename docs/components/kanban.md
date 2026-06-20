# Kanban

## vk-kanban

Drag-and-drop kanban board with columns.

```html
<vk-kanban columns="Backlog,In Progress,Done">
  <div column="0" draggable="true" class="card">
    <div style="font-weight:600;font-size:14px">Task 1</div>
  </div>
  <div column="1" draggable="true" class="card">
    <div style="font-weight:600;font-size:14px">Task 2</div>
  </div>
  <div column="2" draggable="true" class="card">
    <div style="font-weight:600;font-size:14px">Task 3</div>
  </div>
</vk-kanban>
```

| Attribute | Description |
|---|---|
| `columns` | Comma-separated column names |

Child attribute: `column` — column index (0-based)
Events: `vk-add` (when card added), `vk-move` (when card moved)

Cards need `draggable="true"` for drag-and-drop support.
