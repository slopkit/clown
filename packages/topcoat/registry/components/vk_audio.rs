//! `<vk-audio>` from SlopKit UI (`packages/components/media/vk-audio.js`).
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

/// Audio player with segment playback and native controls.
///
/// Renders `<vk-audio>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `src`, `segments`, `label`
///
/// # Events
///
/// - `vk-segment-play` — { id, start, end }
/// - `vk-play`
/// - `vk-pause`
///
/// # Markup
///
/// ```html
/// <vk-audio src="/audio.mp3" segments='[{"id":"a","start":0,"end":30,"label":"Intro"}]' label="Recording"></vk-audio>
/// ```
#[component]
pub async fn vk_audio(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-audio (attrs)>(child)</vk-audio>
    })
}
