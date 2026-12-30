//! `<vk-time-bar>` from SlopKit UI (`packages/components/data-display/vk-time-bar.js`).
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

/// What happened over time, with a playhead: one thin strip, or a lane for each worker or step when it is dragged taller. The reader moves the playhead to look at an earlier moment, zooms with ctrl or cmd and the wheel or a pinch, and moves sideways with shift and the wheel. `lanes`, `spans`, `marks`, `start`, `end` and `at` are also properties that take arrays and milliseconds; set `formatClock(ms, seconds)` and `formatDay(ms)` to write times your own way.
///
/// Renders `<vk-time-bar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `lanes`, `spans`, `marks`, `start`, `end`, `at`, `step`, `height`, `max-height`, `label`, `now-label`
///
/// # Events
///
/// - `vk-seek` — { at: number|null } null means the end
/// - `vk-resize` — { height: number }
///
/// # Markup
///
/// ```html
/// <vk-time-bar start="2026-01-05T09:00Z" end="2026-01-05T10:00Z" lanes='[{"id":"build","name":"Build"}]' spans='[{"lane":"build","from":"2026-01-05T09:05Z","to":"2026-01-05T09:40Z","state":"active","label":"Build","info":"Build ran 35 min"}]'></vk-time-bar>
/// ```
#[component]
pub async fn vk_time_bar(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-time-bar (attrs)>(child)</vk-time-bar>
    })
}
