//! `<vk-fieldset>` from SlopKit UI (`packages/components/forms/vk-fieldset.js`).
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

/// Grouped form fields with legend and error.
///
/// Renders `<vk-fieldset>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `label`, `description`, `error`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-fieldset label="Shipping address" description="Where should we send your order?"> <vk-input label="Street" name="street"></vk-input> <vk-select label="Country" name="country" options="US,CA,UK"></vk-select> </vk-fieldset> <vk-fieldset label="Notifications"> <vk-switch checked>Email updates</vk-switch> <vk-checkbox>SMS alerts</vk-checkbox> </vk-fieldset>
/// ```
#[component]
pub async fn vk_fieldset(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-fieldset (attrs)>(child)</vk-fieldset>
    })
}
