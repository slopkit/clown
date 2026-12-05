//! `<vk-panel>` from SlopKit UI (`packages/components/data-display/vk-panel.js`).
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

/// Values of the `variant` attribute of [`vk_panel`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkPanelVariant {
    /// `variant="light"` (the element's default)
    Light,
    /// `variant="dark"`
    Dark,
}

impl VkPanelVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Light => "light",
            Self::Dark => "dark",
        }
    }
}

/// Values of the `fill` attribute of [`vk_panel`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkPanelFill {
    /// `fill="surface"` (the element's default)
    Surface,
    /// `fill="sunken"`
    Sunken,
}

impl VkPanelFill {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Surface => "surface",
            Self::Sunken => "sunken",
        }
    }
}

/// Values of the `padding` attribute of [`vk_panel`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkPanelPadding {
    /// `padding="none"` (the element's default)
    None,
    /// `padding="sm"`
    Sm,
    /// `padding="md"`
    Md,
}

impl VkPanelPadding {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::None => "none",
            Self::Sm => "sm",
            Self::Md => "md",
        }
    }
}

/// Bordered frame with optional label header — for demos, code blocks, and structured viewers.
///
/// Renders `<vk-panel>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkPanelVariant` → `variant` (default `light`) — Color scheme
/// - `fill: VkPanelFill` → `fill` (default `surface`) — Light panel chrome style
/// - `padding: VkPanelPadding` → `padding` (default `none`) — Body padding (sunken fill always uses lg)
///
/// # Attributes (through `attrs`)
///
/// `label`
///
/// # Slots
///
/// - `label` — Header label (overrides attr)
/// - `actions` — Header trailing actions (e.g. copy button)
/// - `default` — Body content (use vk-tabs embedded for tabbed variants)
///
/// # Markup
///
/// ```html
/// <vk-panel fill="sunken" padding="none"><vk-tabs embedded labels="Primary,Secondary"><div><vk-button variant="primary">Save</vk-button></div><div><vk-button variant="secondary">Cancel</vk-button></div></vk-tabs></vk-panel>
/// ```
#[component]
pub async fn vk_panel(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkPanelVariant>,
    #[default]
    #[into]
    fill: Option<VkPanelFill>,
    #[default]
    #[into]
    padding: Option<VkPanelPadding>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-panel variant=(variant.map(VkPanelVariant::as_str)) fill=(fill.map(VkPanelFill::as_str)) padding=(padding.map(VkPanelPadding::as_str)) (attrs)>(child)</vk-panel>
    })
}
