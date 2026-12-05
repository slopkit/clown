//! `<vk-tabs>` from SlopKit UI (`packages/components/navigation/vk-tabs.js`).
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

/// Values of the `variant` attribute of [`vk_tabs`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkTabsVariant {
    /// `variant="underline"`
    Underline,
    /// `variant="pills"`
    Pills,
}

impl VkTabsVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Underline => "underline",
            Self::Pills => "pills",
        }
    }
}

/// Tabbed panels with underline or pill variant.
///
/// Renders `<vk-tabs>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkTabsVariant` → `variant`
/// - `embedded: bool` → `embedded` — Panel-style chrome when nested in vk-panel
///
/// # Attributes (through `attrs`)
///
/// `labels`, `active`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-change` — { index: number }
///
/// # Markup
///
/// ```html
/// <vk-panel fill="sunken" padding="none"><vk-tabs embedded labels="Primary,Secondary"><div>...</div><div>...</div></vk-tabs></vk-panel>
/// ```
#[component]
pub async fn vk_tabs(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkTabsVariant>,
    #[default] embedded: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-tabs variant=(variant.map(VkTabsVariant::as_str)) embedded=(embedded) (attrs)>(child)</vk-tabs>
    })
}
