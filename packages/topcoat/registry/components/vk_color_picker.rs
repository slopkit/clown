//! `<vk-color-picker>` from SlopKit UI (`packages/components/forms/vk-color-picker.js`).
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

/// Values of the `size` attribute of [`vk_color_picker`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkColorPickerSize {
    /// `size="sm"`
    Sm,
    /// `size="md"`
    Md,
    /// `size="lg"`
    Lg,
}

impl VkColorPickerSize {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Sm => "sm",
            Self::Md => "md",
            Self::Lg => "lg",
        }
    }
}

/// Color picker with a saturation/value field, hue slider, and hex entry in a popover.
///
/// Renders `<vk-color-picker>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `disabled: bool` → `disabled`
/// - `size: VkColorPickerSize` → `size`
/// - `show_value: bool` → `show-value` — — show the hex value next to the swatch
///
/// # Attributes (through `attrs`)
///
/// `value`, `swatches`
///
/// # Events
///
/// - `vk-input` — { value: string } — fires continuously while dragging
/// - `vk-change` — { value: string } — fires when a color is committed
///
/// # Markup
///
/// ```html
/// <vk-color-picker value="#6d28d9" show-value></vk-color-picker>
/// ```
#[component]
pub async fn vk_color_picker(
    cx: &Cx,
    #[default] disabled: bool,
    #[default]
    #[into]
    size: Option<VkColorPickerSize>,
    #[default] show_value: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-color-picker disabled=(disabled) size=(size.map(VkColorPickerSize::as_str)) show-value=(show_value) (attrs)>(child)</vk-color-picker>
    })
}
