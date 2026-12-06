//! `<vk-source-code>` from SlopKit UI (`packages/components/typography/vk-source-code.js`).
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

/// Values of the `theme` attribute of [`vk_source_code`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSourceCodeTheme {
    /// `theme="light"`
    Light,
    /// `theme="dark"`
    Dark,
}

impl VkSourceCodeTheme {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Light => "light",
            Self::Dark => "dark",
        }
    }
}

/// Syntax-highlighted code block with vk-copy button.
///
/// Renders `<vk-source-code>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `linenumbers: bool` → `linenumbers` — Show line numbers
/// - `wrap: bool` → `wrap` — Soft-wrap long lines instead of horizontal scroll
/// - `theme: VkSourceCodeTheme` → `theme`
///
/// # Attributes (through `attrs`)
///
/// `code`, `language`, `lang`
///
/// # Slots
///
/// - `default` — Code content
///
/// # Markup
///
/// ```html
/// <vk-source-code language="html" linenumbers>&lt;vk-button variant="primary"&gt;Save&lt;/vk-button&gt;</vk-source-code>
/// ```
#[component]
pub async fn vk_source_code(
    cx: &Cx,
    #[default] linenumbers: bool,
    #[default] wrap: bool,
    #[default]
    #[into]
    theme: Option<VkSourceCodeTheme>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-source-code linenumbers=(linenumbers) wrap=(wrap) theme=(theme.map(VkSourceCodeTheme::as_str)) (attrs)>(child)</vk-source-code>
    })
}
