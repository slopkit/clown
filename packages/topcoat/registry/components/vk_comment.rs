//! `<vk-comment>` from SlopKit UI (`packages/components/communication/vk-comment.js`).
//!
//! Installed from the `slopkit-ui` registry. The element itself is defined by the
//! library's JavaScript, which `slopkit_ui::head` loads; this module only renders
//! its markup on the server.

#![allow(
    dead_code,
    clippy::doc_markdown,
    clippy::similar_names,
    clippy::fn_params_excessive_bools
)]

use topcoat::{
    Result,
    context::Cx,
    view::{Attributes, Child, View, component, view},
};

/// One comment in a vk-comment-thread: avatar, author, role tag, time, edited, deleted-member and removed states, an actions row (score, Reply link) and nested replies as child vk-comment elements.
///
/// Renders `<vk-comment>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `edited: bool` → `edited` — Shows "edited" after the time
/// - `deleted: bool` → `deleted` — The author's account was deleted: shows a muted "Deleted member" (deleted-label) and a placeholder avatar; the body stays
/// - `removed: bool` → `removed` — The comment itself was removed: replaces the body with removed-label
/// - `collapsed: bool` → `collapsed` — Hides the replies (when the thread is collapsible)
///
/// # Attributes (through `attrs`)
///
/// `author`, `avatar`, `role-tag`, `time`, `datetime`, `href`, `deleted-label`, `removed-label`
///
/// # Slots
///
/// - `default` — Comment body: pre-sanitised HTML (p, a, code, pre, blockquote, lists, img)
/// - `avatar` — Custom avatar element
/// - `author` — Custom author markup, e.g. a profile link
/// - `actions` — Actions row, e.g. `<div slot="actions"><vk-score …></vk-score><a href="?reply=12">Reply</a></div>`
/// - `replies` — Nested vk-comment elements (assigned automatically to child vk-comment elements)
///
/// # Events
///
/// - `vk-toggle` — { collapsed: boolean } when the replies toggle is used
///
/// # Markup
///
/// ```html
/// <vk-comment author="slopkit" role-tag="Admin" time="12 days ago" datetime="2026-11-23" edited><p>Planned.</p><div slot="actions"><vk-button variant="ghost" size="sm" href="?reply=2">Reply</vk-button></div></vk-comment>
/// ```
#[component]
pub async fn vk_comment(
    cx: &Cx,
    #[default] edited: bool,
    #[default] deleted: bool,
    #[default] removed: bool,
    #[default] collapsed: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-comment edited=(edited) deleted=(deleted) removed=(removed) collapsed=(collapsed) (attrs)>(child)</vk-comment>
    })
}
