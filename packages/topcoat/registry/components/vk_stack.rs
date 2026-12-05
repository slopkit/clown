//! `<vk-stack>` from SlopKit UI (`packages/components/layout/vk-stack.js`).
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

/// Values of the `direction` attribute of [`vk_stack`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkStackDirection {
    /// `direction="column"` (the element's default)
    Column,
    /// `direction="row"`
    Row,
    /// `direction="column-reverse"`
    ColumnReverse,
    /// `direction="row-reverse"`
    RowReverse,
}

impl VkStackDirection {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Column => "column",
            Self::Row => "row",
            Self::ColumnReverse => "column-reverse",
            Self::RowReverse => "row-reverse",
        }
    }
}

/// Values of the `gap` attribute of [`vk_stack`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkStackGap {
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
    /// `gap="none"`
    None,
}

impl VkStackGap {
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
            Self::None => "none",
        }
    }
}

/// Values of the `align` attribute of [`vk_stack`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkStackAlign {
    /// `align="start"`
    Start,
    /// `align="center"`
    Center,
    /// `align="end"`
    End,
    /// `align="stretch"`
    Stretch,
}

impl VkStackAlign {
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

/// Values of the `justify` attribute of [`vk_stack`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkStackJustify {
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

impl VkStackJustify {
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

/// Flex stack for vertical or horizontal layouts.
///
/// Renders `<vk-stack>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `direction: VkStackDirection` → `direction` (default `column`)
/// - `gap: VkStackGap` → `gap` (default `md`)
/// - `align: VkStackAlign` → `align`
/// - `justify: VkStackJustify` → `justify`
/// - `wrap: bool` → `wrap` — Allow wrapping
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-stack gap="sm"> <vk-button>First</vk-button> <vk-button variant="secondary">Second</vk-button> </vk-stack> <vk-stack direction="row" gap="sm" align="center"> <vk-button size="sm">Copy</vk-button> <vk-button size="sm" variant="secondary">Paste</vk-button> </vk-stack>
/// ```
#[component]
pub async fn vk_stack(
    cx: &Cx,
    #[default]
    #[into]
    direction: Option<VkStackDirection>,
    #[default]
    #[into]
    gap: Option<VkStackGap>,
    #[default]
    #[into]
    align: Option<VkStackAlign>,
    #[default]
    #[into]
    justify: Option<VkStackJustify>,
    #[default] wrap: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-stack direction=(direction.map(VkStackDirection::as_str)) gap=(gap.map(VkStackGap::as_str)) align=(align.map(VkStackAlign::as_str)) justify=(justify.map(VkStackJustify::as_str)) wrap=(wrap) (attrs)>(child)</vk-stack>
    })
}
