//! `<vk-map>` from SlopKit UI (`packages/components/media/vk-map.js`).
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

/// Values of the `tiles` attribute of [`vk_map`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMapTiles {
    /// `tiles="osm"` (the element's default)
    Osm,
    /// `tiles="dark"`
    Dark,
    /// `tiles="voyager"`
    Voyager,
    /// `tiles="topo"`
    Topo,
}

impl VkMapTiles {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Osm => "osm",
            Self::Dark => "dark",
            Self::Voyager => "voyager",
            Self::Topo => "topo",
        }
    }
}

/// Interactive tile map with pan and zoom, powered by Leaflet.
///
/// Renders `<vk-map>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `tiles: VkMapTiles` → `tiles` (default `osm`) — Basemap tile style
///
/// # Attributes (through `attrs`)
///
/// `lat`, `lng`, `zoom`, `height`, `markers`
///
/// # Events
///
/// - `vk-map-click` — Fired with { lat, lng } when the map is clicked
///
/// # Markup
///
/// ```html
/// <vk-map lat="48.8566" lng="2.3522" zoom="12" height="280" tiles="dark" markers='[{"lat":48.8566,"lng":2.3522,"label":"Paris"}]'></vk-map>
/// ```
#[component]
pub async fn vk_map(
    cx: &Cx,
    #[default]
    #[into]
    tiles: Option<VkMapTiles>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-map tiles=(tiles.map(VkMapTiles::as_str)) (attrs)>(child)</vk-map>
    })
}
