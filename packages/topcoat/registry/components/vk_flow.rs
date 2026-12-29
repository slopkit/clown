//! `<vk-flow>` from SlopKit UI (`packages/components/charts/vk-flow.js`).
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

/// The steps of a process as a graph with the state of each one, for pipelines and workflows. It lays the steps out itself, left to right or top to bottom, whichever keeps the text readable. Drag to move, ctrl or cmd with the wheel or a pinch to zoom. `nodes` and `edges` are also properties that take arrays.
///
/// Renders `<vk-flow>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `controls: bool` → `controls` — Buttons to zoom and to fit
/// - `selectable: bool` → `selectable` — Nodes are buttons
/// - `grow: bool` → `grow` — Take the height the steps need instead of filling a box
///
/// # Attributes (through `attrs`)
///
/// `nodes`, `edges`, `selected`, `label`
///
/// # Events
///
/// - `vk-select` — { id: string }
///
/// # Markup
///
/// ```html
/// <vk-flow grow nodes='[{"id":"build","name":"Build","state":"done"},{"id":"test","name":"Test","state":"active"},{"id":"land","name":"Land","state":"todo"}]' edges='[{"from":"build","to":"test"},{"from":"test","to":"build","back":true,"label":"again"},{"from":"test","to":"land"}]'></vk-flow>
/// ```
#[component]
pub async fn vk_flow(
    cx: &Cx,
    #[default] controls: bool,
    #[default] selectable: bool,
    #[default] grow: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-flow controls=(controls) selectable=(selectable) grow=(grow) (attrs)>(child)</vk-flow>
    })
}
