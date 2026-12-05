//! `<vk-code>` from SlopKit UI (`packages/components/typography/vk-code.js`).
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

/// Values of the `theme` attribute of [`vk_code`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkCodeTheme {
    /// `theme="light"`
    Light,
    /// `theme="dark"`
    Dark,
}

impl VkCodeTheme {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Light => "light",
            Self::Dark => "dark",
        }
    }
}

/// Inline or block code snippet.
///
/// Renders `<vk-code>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `block: bool` → `block` — Block display with padding
/// - `theme: VkCodeTheme` → `theme`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-code>npm install</vk-code> <vk-code block theme="dark">const x = 1;</vk-code>
/// ```
#[component]
pub async fn vk_code(
    cx: &Cx,
    #[default] block: bool,
    #[default]
    #[into]
    theme: Option<VkCodeTheme>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-code block=(block) theme=(theme.map(VkCodeTheme::as_str)) (attrs)>(child)</vk-code>
    })
}
