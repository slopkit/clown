//! `<vk-accordion>` from SlopKit UI (`packages/components/data-display/vk-accordion.js`).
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

/// Expandable sections with animated panels.
///
/// Renders `<vk-accordion>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `multiple: bool` → `multiple` — Allow multiple open items
///
/// # Slots
///
/// - `default` — Child divs with summary attribute
///
/// # Events
///
/// - `vk-open` — { index: number }
/// - `vk-close` — { index: number }
///
/// # Markup
///
/// ```html
/// <vk-accordion> <div summary="Question one?">Answer one.</div> <div summary="Question two?" open>Answer two.</div> </vk-accordion>
/// ```
#[component]
pub async fn vk_accordion(
    cx: &Cx,
    #[default] multiple: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-accordion multiple=(multiple) (attrs)>(child)</vk-accordion>
    })
}
