//! `<vk-output>` from SlopKit UI (`packages/components/feedback/vk-output.js`).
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

/// What a program writes, as it writes it: ANSI colours, progress bars that redraw their line, and a view that stays at the end until the reader scrolls up. Give it pieces with `write(string | Uint8Array)`; `clear()` starts again and `scrollToEnd()` goes back to the end.
///
/// Renders `<vk-output>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `label`, `max-lines`, `empty`
///
/// # Slots
///
/// - `default` — Text to start with, for output that is already there
/// - `note` — A line under the output, such as the state of the connection
/// - `actions` — Links or buttons at the end of that line
///
/// # Events
///
/// - `vk-follow` — { following: boolean } the reader left the end, or came back to it
///
/// # Markup
///
/// ```html
/// <vk-output label="Build" empty="It has written nothing yet."></vk-output>
/// ```
#[component]
pub async fn vk_output(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-output (attrs)>(child)</vk-output>
    })
}
