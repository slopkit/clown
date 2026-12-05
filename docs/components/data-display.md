# Data Display Components

## vk-card

Versatile card container with header, body, and footer slots.

```html
<vk-card variant="elevated" padding="lg">
  <span slot="header">Card Title</span>
  <p>Main content goes here.</p>
  <span slot="footer">Footer info</span>
</vk-card>
```

| Attribute | Values | Description |
|---|---|---|
| `variant` | `outlined`, `elevated`, `filled` | Visual style |
| `padding` | `none`, `sm`, `md`, `lg` | Content padding |
| Slot `header` | — | Optional card header |
| Slot default | — | Main body content |
| Slot `footer` | — | Optional card footer |

## vk-accordion

Collapsible sections with single or multiple open mode.

```html
<vk-accordion>
  <div summary="Section 1">Content for section 1</div>
  <div summary="Section 2" open>Content for section 2</div>
</vk-accordion>
```

| Attribute | Description |
|---|---|
| `multiple` | Allow multiple sections open simultaneously |
| Child `summary` attr | Section title text |
| Child `open` attr | Section expanded by default |

Events: `vk-open`, `vk-close` with `{ index }` detail.

## vk-table

Responsive table with sortable columns and JSON data binding.

```html
<vk-table striped hover
  columns="Name,Role,Email"
  rows='[{"Name":"Alice","Role":"Engineer","Email":"alice@ex.com"},{"Name":"Bob","Role":"Designer","Email":"bob@ex.com"}]'>
</vk-table>
```

| Attribute | Description |
|---|---|
| `striped` | Alternating row background |
| `hover` | Highlight row on hover |
| `columns` | Comma-separated column headers |
| `rows` | JSON array of objects |

Events: `vk-sort` with `{ key, dir }` detail.

## vk-sortable

Reorder rows by a grip or the keyboard and post the order. Wrap a `<table>`
(also a `vk-table` slotted table) or a list.

```html
<form method="post" action="/admin/projects/order">
  <vk-sortable label="project">
    <vk-table stack-sm>
      <table>
        <thead><tr><th></th><th>Project</th><th data-sort-fallback>Move</th></tr></thead>
        <tbody>
          <tr data-label="Clown"><td data-sort-grip><input type="hidden" name="order" value="clown"></td><td>Clown</td>
            <td data-sort-fallback><button name="move" value="clown:down">Down</button></td></tr>
          <tr data-label="Pot"><td data-sort-grip><input type="hidden" name="order" value="pot"></td><td>Pot</td>
            <td data-sort-fallback><button name="move" value="pot:up">Up</button></td></tr>
        </tbody>
      </table>
    </vk-table>
  </vk-sortable>
  <button>Save order</button>
</form>
```

The hidden inputs post in DOM order (`order=clown&order=pot`). Without JS
the `data-sort-fallback` buttons post `move=pot:up` and the server re-renders;
once defined they are hidden and a grip button is added to each
`[data-sort-grip]` cell. Keyboard: Space/Enter picks up, ArrowUp/ArrowDown
(Home/End) move, Space/Enter drops, Escape cancels, Alt+ArrowUp/ArrowDown
moves directly. `data-sort-locked` pins a row, `auto-submit` submits after
each move, and `vk-reorder` fires `{ order, id, from, to }`.

## vk-list

Ordered, unordered, or plain list with spacing control.

```html
<vk-list variant="ordered" spacing="lg">
  <li>First item</li>
  <li>Second item</li>
</vk-list>
```

| Attribute | Values | Description |
|---|---|---|
| `variant` | `unordered`, `ordered`, `plain` | List style type |
| `marker` | `disc`, `circle`, `square`, `none` | Override marker style |
| `spacing` | `sm`, `md`, `lg` | Gap between items |

## vk-carousel

Slide carousel with prev/next buttons and dot navigation.

```html
<vk-carousel>
  <div>Slide 1</div>
  <div>Slide 2</div>
  <div>Slide 3</div>
</vk-carousel>
```

| Attribute | Description |
|---|---|
| `hide-controls` | Hide navigation buttons and dots |
| `current` | Set active slide index (0-based) |

Events: slides must be direct children; each becomes a slide.
