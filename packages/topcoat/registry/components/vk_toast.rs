//! `<vk-toast>` from SlopKit UI (`packages/components/feedback/vk-toast.js`).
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

/// Values of the `position` attribute of [`vk_toast`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkToastPosition {
    /// `position="top-right"`
    TopRight,
    /// `position="top-left"`
    TopLeft,
    /// `position="bottom-right"`
    BottomRight,
    /// `position="bottom-left"`
    BottomLeft,
}

impl VkToastPosition {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::TopRight => "top-right",
            Self::TopLeft => "top-left",
            Self::BottomRight => "bottom-right",
            Self::BottomLeft => "bottom-left",
        }
    }
}

/// Toast notification container. Call .show() on the element.
///
/// Renders `<vk-toast>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `position: VkToastPosition` → `position`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-show` — { message, variant }
/// - `vk-dismiss` — {}
///
/// # Markup
///
/// ```html
/// <vk-toast id="toast"></vk-toast> <script> document.getElementById("toast").show("Done!", { variant: "success" }); </script>
/// ```
#[component]
pub async fn vk_toast(
    cx: &Cx,
    #[default]
    #[into]
    position: Option<VkToastPosition>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-toast position=(position.map(VkToastPosition::as_str)) (attrs)>(child)</vk-toast>
    })
}
