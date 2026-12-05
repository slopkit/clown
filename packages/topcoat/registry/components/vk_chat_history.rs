//! `<vk-chat-history>` from SlopKit UI (`packages/components/communication/vk-chat-history.js`).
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

/// Values of the `variant` attribute of [`vk_chat_history`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkChatHistoryVariant {
    /// `variant="outlined"`
    Outlined,
    /// `variant="elevated"`
    Elevated,
}

impl VkChatHistoryVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Outlined => "outlined",
            Self::Elevated => "elevated",
        }
    }
}

/// Full chat thread with header and input.
///
/// Renders `<vk-chat-history>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkChatHistoryVariant` → `variant`
/// - `no_input: bool` → `no-input`
/// - `no_header: bool` → `no-header`
///
/// # Attributes (through `attrs`)
///
/// `name`, `presence`
///
/// # Slots
///
/// - `default` — vk-chat-bubble children
///
/// # Events
///
/// - `vk-send` — { text: string }
///
/// # Markup
///
/// ```html
/// <vk-chat-history name="Team"> <vk-chat-bubble name="Ada">Hello</vk-chat-bubble> </vk-chat-history>
/// ```
#[component]
pub async fn vk_chat_history(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkChatHistoryVariant>,
    #[default] no_input: bool,
    #[default] no_header: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-chat-history variant=(variant.map(VkChatHistoryVariant::as_str)) no-input=(no_input) no-header=(no_header) (attrs)>(child)</vk-chat-history>
    })
}
