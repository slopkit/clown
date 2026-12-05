//! `<vk-timeline>` from SlopKit UI (`packages/components/data-display/vk-timeline.js`).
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

/// Values of the `orientation` attribute of [`vk_timeline`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkTimelineOrientation {
    /// `orientation="vertical"`
    Vertical,
    /// `orientation="horizontal"`
    Horizontal,
}

impl VkTimelineOrientation {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Vertical => "vertical",
            Self::Horizontal => "horizontal",
        }
    }
}

/// Values of the `node-align` attribute of [`vk_timeline`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkTimelineNodeAlign {
    /// `node-align="auto"`
    Auto,
    /// `node-align="center"`
    Center,
    /// `node-align="start"`
    Start,
}

impl VkTimelineNodeAlign {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Auto => "auto",
            Self::Center => "center",
            Self::Start => "start",
        }
    }
}

/// Values of the `size` attribute of [`vk_timeline`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkTimelineSize {
    /// `size="md"`
    Md,
    /// `size="sm"`
    Sm,
}

impl VkTimelineSize {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Md => "md",
            Self::Sm => "sm",
        }
    }
}

/// Staged or flat vertical/horizontal timeline with numbered nodes, connectors, and icon cards.
///
/// Renders `<vk-timeline>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `orientation: VkTimelineOrientation` → `orientation`
/// - `node_align: VkTimelineNodeAlign` → `node-align` — Vertical flat node alignment to card (auto centers short cards, starts long ones)
/// - `size: VkTimelineSize` → `size`
///
/// # Attributes (through `attrs`)
///
/// `stages`, `items`
///
/// # Slots
///
/// - `default` — Stage elements (`step`, `title`, `desc`) with nested sub-steps, or flat item elements
///
/// # Markup
///
/// ```html
/// <vk-timeline items='[{"step":"1","icon":"edit","title":"Brief","desc":"Share context"},{"step":"2","icon":"rocket","title":"Launch","desc":"Ship to production"}]'></vk-timeline>
/// ```
#[component]
pub async fn vk_timeline(
    cx: &Cx,
    #[default]
    #[into]
    orientation: Option<VkTimelineOrientation>,
    #[default]
    #[into]
    node_align: Option<VkTimelineNodeAlign>,
    #[default]
    #[into]
    size: Option<VkTimelineSize>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-timeline orientation=(orientation.map(VkTimelineOrientation::as_str)) node-align=(node_align.map(VkTimelineNodeAlign::as_str)) size=(size.map(VkTimelineSize::as_str)) (attrs)>(child)</vk-timeline>
    })
}
