//! `<vk-steps>` from SlopKit UI (`packages/components/navigation/vk-steps.js`).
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

/// Values of the `orientation` attribute of [`vk_steps`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkStepsOrientation {
    /// `orientation="horizontal"`
    Horizontal,
    /// `orientation="vertical"`
    Vertical,
}

impl VkStepsOrientation {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Horizontal => "horizontal",
            Self::Vertical => "vertical",
        }
    }
}

/// Multi-step progress indicator.
///
/// Renders `<vk-steps>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `orientation: VkStepsOrientation` → `orientation`
///
/// # Attributes (through `attrs`)
///
/// `labels`, `current`, `size`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-steps labels="Account,Profile,Done" current="1"></vk-steps>
/// ```
#[component]
pub async fn vk_steps(
    cx: &Cx,
    #[default]
    #[into]
    orientation: Option<VkStepsOrientation>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-steps orientation=(orientation.map(VkStepsOrientation::as_str)) (attrs)>(child)</vk-steps>
    })
}
