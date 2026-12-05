//! `<vk-form>` from SlopKit UI (`packages/components/forms/vk-form.js`).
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

/// Form wrapper with validation and submit handling.
///
/// Renders `<vk-form>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Slots
///
/// - `default` — Form fields
///
/// # Events
///
/// - `vk-submit` — { data: Record&lt;string, string&gt; }
/// - `vk-error` — { errors: Array }
///
/// # Markup
///
/// ```html
/// <vk-form id="myForm"> <vk-input label="Name" name="name" required></vk-input> <vk-button type="submit">Submit</vk-button> </vk-form>
/// ```
#[component]
pub async fn vk_form(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-form (attrs)>(child)</vk-form>
    })
}
