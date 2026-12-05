//! `<vk-radio>` from SlopKit UI (`packages/components/forms/vk-radio.js`).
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

/// Radio button for grouped selection.
///
/// Renders `<vk-radio>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `checked: bool` → `checked`
/// - `disabled: bool` → `disabled`
///
/// # Attributes (through `attrs`)
///
/// `name`, `value`
///
/// # Slots
///
/// - `default` — Label text
///
/// # Events
///
/// - `vk-change` — { value: string }
///
/// # Markup
///
/// ```html
/// <vk-radio name="plan" value="monthly" checked>Monthly</vk-radio> <vk-radio name="plan" value="yearly">Yearly</vk-radio>
/// ```
#[component]
pub async fn vk_radio(
    cx: &Cx,
    #[default] checked: bool,
    #[default] disabled: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-radio checked=(checked) disabled=(disabled) (attrs)>(child)</vk-radio>
    })
}
