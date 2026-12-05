//! `<vk-date-range>` from SlopKit UI (`packages/components/date/vk-date-range.js`).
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

/// Range picker built on vk-calendar — click start, then end.
///
/// Renders `<vk-date-range>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `start`, `end`, `label`, `min`, `max`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-change` — { start: string, end: string }
///
/// # Markup
///
/// ```html
/// <vk-date-range label="Period" start="2026-01-01" end="2026-06-30"></vk-date-range>
/// ```
#[component]
pub async fn vk_date_range(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-date-range (attrs)>(child)</vk-date-range>
    })
}
