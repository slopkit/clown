//! `<vk-dashboard>` from SlopKit UI (`packages/components/dashboards/vk-dashboard.js`).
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

/// Values of the `gap` attribute of [`vk_dashboard`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDashboardGap {
    /// `gap="none"`
    None,
    /// `gap="xs"`
    Xs,
    /// `gap="sm"`
    Sm,
    /// `gap="md"`
    Md,
    /// `gap="lg"`
    Lg,
}

impl VkDashboardGap {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::None => "none",
            Self::Xs => "xs",
            Self::Sm => "sm",
            Self::Md => "md",
            Self::Lg => "lg",
        }
    }
}

/// CSS grid container for dashboard layouts.
///
/// Renders `<vk-dashboard>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `gap: VkDashboardGap` → `gap`
///
/// # Attributes (through `attrs`)
///
/// `columns`
///
/// # Slots
///
/// - `default` — Dashboard tiles
///
/// # Markup
///
/// ```html
/// <vk-dashboard columns="12" gap="sm"><vk-dashboard-tile span="4">...</vk-dashboard-tile></vk-dashboard>
/// ```
#[component]
pub async fn vk_dashboard(
    cx: &Cx,
    #[default]
    #[into]
    gap: Option<VkDashboardGap>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-dashboard gap=(gap.map(VkDashboardGap::as_str)) (attrs)>(child)</vk-dashboard>
    })
}
