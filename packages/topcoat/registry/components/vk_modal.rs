//! `<vk-modal>` from SlopKit UI (`packages/components/overlay/vk-modal.js`).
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

/// Dialog modal with focus trap and backdrop.
///
/// Renders `<vk-modal>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
///
/// # Attributes (through `attrs`)
///
/// `max-width`
///
/// # Slots
///
/// - `title` — Dialog title
/// - `default` — Body content
/// - `footer` — Action buttons
///
/// # Events
///
/// - `vk-open` — {}
/// - `vk-close` — {}
///
/// # Markup
///
/// ```html
/// <vk-button id="openModal">Open</vk-button> <vk-modal id="modal"> <span slot="title">Confirm</span> Are you sure? </vk-modal>
/// ```
#[component]
pub async fn vk_modal(
    cx: &Cx,
    #[default] open: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-modal open=(open) (attrs)>(child)</vk-modal>
    })
}
