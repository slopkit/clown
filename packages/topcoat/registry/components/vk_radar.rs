//! `<vk-radar>` from SlopKit UI (`packages/components/charts/vk-radar.js`).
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

/// Radar chart for comparing one or more series across shared axes.
///
/// Renders `<vk-radar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `data`, `options`, `theme`, `height`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-radar height="320" data='{"axes":["Safety","Coverage"],"series":[{"label":"protector","values":[90,72]}]}'></vk-radar>
/// ```
#[component]
pub async fn vk_radar(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-radar (attrs)>(child)</vk-radar>
    })
}
