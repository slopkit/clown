//! `<vk-agent-chat>` from SlopKit UI (`packages/components/communication/vk-agent-chat.js`).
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

/// Values of the `density` attribute of [`vk_agent_chat`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkAgentChatDensity {
    /// `density="compact"`
    Compact,
    /// `density="comfortable"`
    Comfortable,
}

impl VkAgentChatDensity {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Compact => "compact",
            Self::Comfortable => "comfortable",
        }
    }
}

/// Streaming agent chat that wraps the @slopkit/chat element.
///
/// Renders `<vk-agent-chat>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `disabled: bool` → `disabled` — Disable the composer (no token / read-only view).
/// - `readonly: bool` → `readonly` — Alias for disabled.
/// - `density: VkAgentChatDensity` → `density` — Composer spacing.
///
/// # Events
///
/// - `prompt` — { text: string }
/// - `stop` — {}
/// - `status` — { status: string }
///
/// # Markup
///
/// ```html
/// <vk-agent-chat style="height:360px;max-width:420px"></vk-agent-chat>
/// ```
#[component]
pub async fn vk_agent_chat(
    cx: &Cx,
    #[default] disabled: bool,
    #[default] readonly: bool,
    #[default]
    #[into]
    density: Option<VkAgentChatDensity>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-agent-chat disabled=(disabled) readonly=(readonly) density=(density.map(VkAgentChatDensity::as_str)) (attrs)>(child)</vk-agent-chat>
    })
}
