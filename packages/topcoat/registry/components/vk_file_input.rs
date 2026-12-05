//! `<vk-file-input>` from SlopKit UI (`packages/components/forms/vk-file-input.js`).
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

/// Drag-and-drop file upload zone.
///
/// Renders `<vk-file-input>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `multiple: bool` → `multiple`
/// - `disabled: bool` → `disabled`
///
/// # Attributes (through `attrs`)
///
/// `accept`, `label`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-change` — { files: File[], file: File }
///
/// # Markup
///
/// ```html
/// <vk-file-input accept=".json,.csv" label="Drop JSON or CSV"></vk-file-input>
/// ```
#[component]
pub async fn vk_file_input(
    cx: &Cx,
    #[default] multiple: bool,
    #[default] disabled: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-file-input multiple=(multiple) disabled=(disabled) (attrs)>(child)</vk-file-input>
    })
}
