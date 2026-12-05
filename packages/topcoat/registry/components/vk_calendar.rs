//! `<vk-calendar>` from SlopKit UI (`packages/components/date/vk-calendar.js`).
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

/// Date picker calendar with keyboard navigation.
///
/// Renders `<vk-calendar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `range: bool` → `range` — Range selection mode
///
/// # Attributes (through `attrs`)
///
/// `value`, `min`, `max`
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
/// <vk-calendar value="2026-06-20"></vk-calendar>
/// ```
#[component]
pub async fn vk_calendar(
    cx: &Cx,
    #[default] range: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-calendar range=(range) (attrs)>(child)</vk-calendar>
    })
}
