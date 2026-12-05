//! `<vk-chat-bubble>` from SlopKit UI (`packages/components/communication/vk-chat-bubble.js`).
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

/// Values of the `side` attribute of [`vk_chat_bubble`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkChatBubbleSide {
    /// `side="left"` (the element's default)
    Left,
    /// `side="right"`
    Right,
}

impl VkChatBubbleSide {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Left => "left",
            Self::Right => "right",
        }
    }
}

/// Values of the `status` attribute of [`vk_chat_bubble`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkChatBubbleStatus {
    /// `status="sent"`
    Sent,
    /// `status="delivered"`
    Delivered,
    /// `status="read"`
    Read,
}

impl VkChatBubbleStatus {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Sent => "sent",
            Self::Delivered => "delivered",
            Self::Read => "read",
        }
    }
}

/// Values of the `variant` attribute of [`vk_chat_bubble`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkChatBubbleVariant {
    /// `variant="filled"`
    Filled,
    /// `variant="outlined"`
    Outlined,
}

impl VkChatBubbleVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Filled => "filled",
            Self::Outlined => "outlined",
        }
    }
}

/// Values of the `size` attribute of [`vk_chat_bubble`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkChatBubbleSize {
    /// `size="sm"`
    Sm,
    /// `size="md"` (the element's default)
    Md,
}

impl VkChatBubbleSize {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Sm => "sm",
            Self::Md => "md",
        }
    }
}

/// Individual chat message bubble.
///
/// Renders `<vk-chat-bubble>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `side: VkChatBubbleSide` → `side` (default `left`)
/// - `status: VkChatBubbleStatus` → `status`
/// - `variant: VkChatBubbleVariant` → `variant`
/// - `size: VkChatBubbleSize` → `size` (default `md`) — Avatar size
///
/// # Attributes (through `attrs`)
///
/// `name`, `time`
///
/// # Slots
///
/// - `default` — Message text
/// - `avatar` — Custom avatar
///
/// # Markup
///
/// ```html
/// <vk-chat-bubble name="Ada" time="9:02 AM">Hello!</vk-chat-bubble> <vk-chat-bubble side="right" status="read">Hi there</vk-chat-bubble>
/// ```
#[component]
pub async fn vk_chat_bubble(
    cx: &Cx,
    #[default]
    #[into]
    side: Option<VkChatBubbleSide>,
    #[default]
    #[into]
    status: Option<VkChatBubbleStatus>,
    #[default]
    #[into]
    variant: Option<VkChatBubbleVariant>,
    #[default]
    #[into]
    size: Option<VkChatBubbleSize>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-chat-bubble side=(side.map(VkChatBubbleSide::as_str)) status=(status.map(VkChatBubbleStatus::as_str)) variant=(variant.map(VkChatBubbleVariant::as_str)) size=(size.map(VkChatBubbleSize::as_str)) (attrs)>(child)</vk-chat-bubble>
    })
}
