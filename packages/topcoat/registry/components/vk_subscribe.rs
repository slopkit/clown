//! `<vk-subscribe>` from SlopKit UI (`packages/components/forms/vk-subscribe.js`).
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

/// Values of the `variant` attribute of [`vk_subscribe`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSubscribeVariant {
    /// `variant="letter"` (the element's default)
    Letter,
    /// `variant="plain"`
    Plain,
}

impl VkSubscribeVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Letter => "letter",
            Self::Plain => "plain",
        }
    }
}

/// Values of the `frequency-value` attribute of [`vk_subscribe`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSubscribeFrequencyValue {
    /// `frequency-value="now"`
    Now,
    /// `frequency-value="daily"` (the element's default)
    Daily,
}

impl VkSubscribeFrequencyValue {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Now => "now",
            Self::Daily => "daily",
        }
    }
}

/// Values of the `status` attribute of [`vk_subscribe`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSubscribeStatus {
    /// `status="idle"` (the element's default)
    Idle,
    /// `status="pending"`
    Pending,
    /// `status="sent"`
    Sent,
}

impl VkSubscribeStatus {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Idle => "idle",
            Self::Pending => "pending",
            Self::Sent => "sent",
        }
    }
}

/// Email sign-up. `variant="letter"` reads like the head of the email people will get, with a From row, the email field as its To row and an optional figure on the top rule; `variant="plain"` is a compact field and button. It checks the address, emits `vk-submit` and shows the `status` and `error` you set; it never sends a request.
///
/// Renders `<vk-subscribe>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkSubscribeVariant` → `variant` (default `letter`)
/// - `frequency: bool` → `frequency` — Shows a Right away / Once a day choice beside the button: a menu in the letter, two segments in plain
/// - `frequency_value: VkSubscribeFrequencyValue` → `frequency-value` (default `daily`) — The chosen frequency; follows the reader's choice
/// - `status: VkSubscribeStatus` → `status` (default `idle`) — Set `pending` while your request runs and `sent` when it succeeded
///
/// # Attributes (through `attrs`)
///
/// `heading`, `text`, `from-name`, `from-address`, `placeholder`, `button-label`, `note`, `error`, `sent-to`
///
/// # Slots
///
/// - `figure` — Image that stands on the letter's top rule
/// - `heading` — Heading element, to pick its level
/// - `text` — Text under the heading
/// - `note` — Small print, e.g. with links
/// - `sent` — Replaces the "Check your inbox" message; the "use another address" line stays
///
/// # Events
///
/// - `vk-submit` — { email: string, frequency: "now"|"daily"|null, website: string }: the address looks valid. `frequency` is null without the `frequency` attribute. A filled `website` is a bot: drop it, but answer as usual
/// - `vk-reset` — {}: "use another address" was used; the form is already back, with the address selected
///
/// # Markup
///
/// ```html
/// <vk-subscribe heading="Get the next one by email" text="I write now and then." from-name="Wito" from-address="wito@example.com" note="You confirm by email first."><img slot="figure" src="portrait.png" alt=""></vk-subscribe> <vk-subscribe variant="plain" frequency button-label="Follow" note="New comments on this post only."></vk-subscribe>
/// ```
#[component]
pub async fn vk_subscribe(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkSubscribeVariant>,
    #[default] frequency: bool,
    #[default]
    #[into]
    frequency_value: Option<VkSubscribeFrequencyValue>,
    #[default]
    #[into]
    status: Option<VkSubscribeStatus>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-subscribe variant=(variant.map(VkSubscribeVariant::as_str)) frequency=(frequency) frequency-value=(frequency_value.map(VkSubscribeFrequencyValue::as_str)) status=(status.map(VkSubscribeStatus::as_str)) (attrs)>(child)</vk-subscribe>
    })
}
