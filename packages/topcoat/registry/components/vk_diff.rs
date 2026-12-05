//! `<vk-diff>` from SlopKit UI (`packages/components/data-display/vk-diff.js`).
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

/// Values of the `mode` attribute of [`vk_diff`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDiffMode {
    /// `mode="unified"`
    Unified,
    /// `mode="split"`
    Split,
}

impl VkDiffMode {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Unified => "unified",
            Self::Split => "split",
        }
    }
}

/// Unified or split text/code diff viewer.
///
/// Renders `<vk-diff>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `mode: VkDiffMode` → `mode`
///
/// # Attributes (through `attrs`)
///
/// `before`, `after`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-diff before="line one" after="line two"></vk-diff>
/// ```
#[component]
pub async fn vk_diff(
    cx: &Cx,
    #[default]
    #[into]
    mode: Option<VkDiffMode>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-diff mode=(mode.map(VkDiffMode::as_str)) (attrs)>(child)</vk-diff>
    })
}
