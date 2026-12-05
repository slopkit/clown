//! `<vk-segmented>` from SlopKit UI (`packages/components/forms/vk-segmented.js`).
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

/// Single-select segmented control.
///
/// Renders `<vk-segmented>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `options`, `value`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-change` — { value: string }
///
/// # Markup
///
/// ```html
/// <vk-segmented options="Day,Week,Month" value="Week"></vk-segmented>
/// ```
#[component]
pub async fn vk_segmented(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-segmented (attrs)>(child)</vk-segmented>
    })
}
