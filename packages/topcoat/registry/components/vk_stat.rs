//! `<vk-stat>` from SlopKit UI (`packages/components/data-display/vk-stat.js`).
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

/// Values of the `variant` attribute of [`vk_stat`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkStatVariant {
    /// `variant="outlined"`
    Outlined,
    /// `variant="elevated"`
    Elevated,
}

impl VkStatVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Outlined => "outlined",
            Self::Elevated => "elevated",
        }
    }
}

/// KPI metric with optional trend and icon.
///
/// Renders `<vk-stat>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkStatVariant` → `variant`
///
/// # Attributes (through `attrs`)
///
/// `title`, `value`, `description`, `trend`, `icon`
///
/// # Slots
///
/// - `icon` — Leading icon or avatar
///
/// # Markup
///
/// ```html
/// <vk-stat title="Revenue" value="$48.2k" trend="+12.5%" description="vs last month"> <vk-icon slot="icon" name="dollar" size="20"></vk-icon> </vk-stat>
/// ```
#[component]
pub async fn vk_stat(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkStatVariant>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-stat variant=(variant.map(VkStatVariant::as_str)) (attrs)>(child)</vk-stat>
    })
}
