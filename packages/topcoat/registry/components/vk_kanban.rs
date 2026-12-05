//! `<vk-kanban>` from SlopKit UI (`packages/components/data-display/vk-kanban.js`).
//!
//! Installed from the `slopkit-ui` registry. The element itself is defined by the
//! library's JavaScript, which `slopkit_ui::head` loads; this module only renders
//! its markup on the server.

#![allow(dead_code, clippy::doc_markdown, clippy::similar_names)]

use topcoat::{
    Result,
    context::Cx,
    view::{Attributes, Child, View, component, view},
};

/// Drag-and-drop kanban board.
///
/// Renders `<vk-kanban>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `columns`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-add` — { title: string }
/// - `vk-move` — {}
///
/// # Markup
///
/// ```html
/// <vk-kanban columns="Todo,Doing,Done"></vk-kanban>
/// ```
#[component]
pub async fn vk_kanban(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-kanban (attrs)>(child)</vk-kanban>
    })
}
