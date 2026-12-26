//! `<vk-comment-form>` from SlopKit UI (`packages/components/communication/vk-comment-form.js`).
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

/// Values of the `mode` attribute of [`vk_comment_form`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkCommentFormMode {
    /// `mode="new"` (the element's default)
    New,
    /// `mode="reply"`
    Reply,
    /// `mode="edit"`
    Edit,
}

impl VkCommentFormMode {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::New => "new",
            Self::Reply => "reply",
            Self::Edit => "edit",
        }
    }
}

/// Values of the `step` attribute of [`vk_comment_form`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkCommentFormStep {
    /// `step="write"` (the element's default)
    Write,
    /// `step="code"`
    Code,
}

impl VkCommentFormStep {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Write => "write",
            Self::Code => "code",
        }
    }
}

/// Comment composer for vk-comment-thread. Starts as one text field, shows name, email and the buttons once it has focus or text, then a step for the one-time code from the email. It checks the fields and emits events; you send the request and set `pending`, `step` and `errors`. The text is kept through errors, steps and attribute changes until `reset()`.
///
/// Renders `<vk-comment-form>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `mode: VkCommentFormMode` → `mode` (default `new`) — `reply` and `edit` open with the buttons and Cancel; `edit` asks for no name or email
/// - `step: VkCommentFormStep` → `step` (default `write`) — Set `code` once the email with the one-time code is on its way
/// - `pending: bool` → `pending` — Your request is running: shows progress and ignores another submit
/// - `github: bool` → `github` — Shows "Post with GitHub"
///
/// # Attributes (through `attrs`)
///
/// `label`, `submit-label`, `author`, `maxlength`, `sent-to`
///
/// # Events
///
/// - `vk-submit` — { body: string, name: string, email: string, website: string }: the fields are valid; `name` and `email` are empty for a known author and in `edit`. A filled `website` is a bot: drop it, but answer as usual
/// - `vk-code` — { code: string }: all six digits are in, or a full code is sent again
/// - `vk-provider` — { provider: "github", body: string }: the text is valid
/// - `vk-back` — {}: "Go back and edit" was used; the form is already back on `write`
/// - `vk-cancel` — {}: Cancel was used in `reply` or `edit`; the text stays until you remove the form or call `reset()`
///
/// # Markup
///
/// ```html
/// <vk-comment-form github></vk-comment-form> <vk-comment-form mode="reply" author="Marta"></vk-comment-form>
/// ```
#[component]
pub async fn vk_comment_form(
    cx: &Cx,
    #[default]
    #[into]
    mode: Option<VkCommentFormMode>,
    #[default]
    #[into]
    step: Option<VkCommentFormStep>,
    #[default] pending: bool,
    #[default] github: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-comment-form mode=(mode.map(VkCommentFormMode::as_str)) step=(step.map(VkCommentFormStep::as_str)) pending=(pending) github=(github) (attrs)>(child)</vk-comment-form>
    })
}
