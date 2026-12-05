//! `<vk-editable>` from SlopKit UI (`packages/components/editor/vk-editable.js`).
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

/// Click-to-edit inline text field.
///
/// Renders `<vk-editable>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `editing: bool` → `editing`
///
/// # Attributes (through `attrs`)
///
/// `value`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-edit-start` — {}
/// - `vk-save` — { value: string }
/// - `vk-cancel` — {}
///
/// # Markup
///
/// ```html
/// <vk-editable value="Click to edit"></vk-editable>
/// ```
#[component]
pub async fn vk_editable(
    cx: &Cx,
    #[default] editing: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-editable editing=(editing) (attrs)>(child)</vk-editable>
    })
}
