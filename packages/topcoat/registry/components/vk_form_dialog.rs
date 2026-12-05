//! `<vk-form-dialog>` from SlopKit UI (`packages/components/overlay/vk-form-dialog.js`).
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

/// Form dialog preset with validation, built-in actions, and submit loading state.
///
/// Renders `<vk-form-dialog>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
/// - `submitting: bool` → `submitting` — Disables actions and shows loading on submit
/// - `dismissible: bool` → `dismissible` (default `true`; `false` renders `dismissible="false"`) — Close on backdrop click and Escape
///
/// # Attributes (through `attrs`)
///
/// `title`, `description`, `cancel-label`, `submit-label`, `max-width`
///
/// # Slots
///
/// - `default` — Form fields (e.g. vk-input, vk-select)
/// - `actions` — Optional footer actions (replaces default Cancel/Save buttons)
///
/// # Events
///
/// - `vk-open` — {}
/// - `vk-close` — {}
/// - `vk-cancel` — {}
/// - `vk-submit` — { data: Record&lt;string, unknown&gt; }
/// - `vk-error` — { errors: string[] }
///
/// # Markup
///
/// ```html
/// <vk-button id="openProfile">Edit profile</vk-button> <vk-form-dialog id="profileDialog" title="Edit profile" description="Update your public profile details."> <vk-input label="Display name" name="name" required value="Alex"></vk-input> <vk-input label="Email" name="email" type="email" required value="alex@example.com"></vk-input> </vk-form-dialog>
/// ```
#[component]
pub async fn vk_form_dialog(
    cx: &Cx,
    #[default] open: bool,
    #[default] submitting: bool,
    #[default(true)] dismissible: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-form-dialog open=(open) submitting=(submitting) dismissible=((!dismissible).then_some("false")) (attrs)>(child)</vk-form-dialog>
    })
}
