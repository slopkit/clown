//! `<vk-row>` from SlopKit UI (`packages/components/layout/vk-row.js`).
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

/// Values of the `gap` attribute of [`vk_row`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkRowGap {
    /// `gap="xs"`
    Xs,
    /// `gap="sm"`
    Sm,
    /// `gap="md"` (the element's default)
    Md,
    /// `gap="lg"`
    Lg,
    /// `gap="xl"`
    Xl,
    /// `gap="2xl"`
    N2xl,
}

impl VkRowGap {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Xs => "xs",
            Self::Sm => "sm",
            Self::Md => "md",
            Self::Lg => "lg",
            Self::Xl => "xl",
            Self::N2xl => "2xl",
        }
    }
}

/// Values of the `align` attribute of [`vk_row`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkRowAlign {
    /// `align="start"`
    Start,
    /// `align="center"`
    Center,
    /// `align="end"`
    End,
    /// `align="stretch"`
    Stretch,
}

impl VkRowAlign {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Start => "start",
            Self::Center => "center",
            Self::End => "end",
            Self::Stretch => "stretch",
        }
    }
}

/// Values of the `justify` attribute of [`vk_row`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkRowJustify {
    /// `justify="start"`
    Start,
    /// `justify="center"`
    Center,
    /// `justify="end"`
    End,
    /// `justify="between"`
    Between,
    /// `justify="around"`
    Around,
}

impl VkRowJustify {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Start => "start",
            Self::Center => "center",
            Self::End => "end",
            Self::Between => "between",
            Self::Around => "around",
        }
    }
}

/// Flex row with configurable gap and alignment.
///
/// Renders `<vk-row>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `gap: VkRowGap` → `gap` (default `md`)
/// - `align: VkRowAlign` → `align`
/// - `justify: VkRowJustify` → `justify`
/// - `wrap: bool` → `wrap` — Allow columns to wrap to the next line
/// - `stack_sm: bool` → `stack-sm` — Stack columns vertically when row is narrower than --vk-breakpoint-sm
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-row gap="md"> <vk-col ratio="1">Half</vk-col> <vk-col ratio="1">Half</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">Full width</vk-col> </vk-row>
/// ```
#[component]
pub async fn vk_row(
    cx: &Cx,
    #[default]
    #[into]
    gap: Option<VkRowGap>,
    #[default]
    #[into]
    align: Option<VkRowAlign>,
    #[default]
    #[into]
    justify: Option<VkRowJustify>,
    #[default] wrap: bool,
    #[default] stack_sm: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-row gap=(gap.map(VkRowGap::as_str)) align=(align.map(VkRowAlign::as_str)) justify=(justify.map(VkRowJustify::as_str)) wrap=(wrap) stack-sm=(stack_sm) (attrs)>(child)</vk-row>
    })
}
