//! `<vk-callout>` from SlopKit UI (`packages/components/feedback/vk-callout.js`).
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

/// Values of the `variant` attribute of [`vk_callout`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkCalloutVariant {
    /// `variant="note"`
    Note,
    /// `variant="tip"`
    Tip,
    /// `variant="important"`
    Important,
}

impl VkCalloutVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Note => "note",
            Self::Tip => "tip",
            Self::Important => "important",
        }
    }
}

/// Neutral aside box for tips and research notes.
///
/// Renders `<vk-callout>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkCalloutVariant` → `variant`
///
/// # Attributes (through `attrs`)
///
/// `title`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-callout variant="tip" title="Tip">Use vk-json to inspect API responses.</vk-callout>
/// ```
#[component]
pub async fn vk_callout(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkCalloutVariant>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-callout variant=(variant.map(VkCalloutVariant::as_str)) (attrs)>(child)</vk-callout>
    })
}
