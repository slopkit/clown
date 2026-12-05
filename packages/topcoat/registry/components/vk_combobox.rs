//! `<vk-combobox>` from SlopKit UI (`packages/components/forms/vk-combobox.js`).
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

/// Values of the `filter` attribute of [`vk_combobox`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkComboboxFilter {
    /// `filter="local"` (the element's default)
    Local,
    /// `filter="remote"`
    Remote,
}

impl VkComboboxFilter {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Local => "local",
            Self::Remote => "remote",
        }
    }
}

/// Searchable combobox with local or remote filtering and keyboard navigation.
///
/// Renders `<vk-combobox>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `disabled: bool` → `disabled`
/// - `loading: bool` → `loading`
/// - `clearable: bool` → `clearable` (default `true`; `false` renders `clearable="false"`)
/// - `filter: VkComboboxFilter` → `filter` (default `local`)
///
/// # Attributes (through `attrs`)
///
/// `label`, `value`, `placeholder`, `options`, `debounce`
///
/// # Events
///
/// - `vk-change` — { value: string, option?: object }
/// - `vk-search` — { value: string }
/// - `vk-open` — {}
/// - `vk-close` — {}
///
/// # Markup
///
/// ```html
/// <vk-combobox label="Assignee" options='[{"value":"a","label":"Alex","initials":"AL"}]'></vk-combobox>
/// ```
#[component]
pub async fn vk_combobox(
    cx: &Cx,
    #[default] disabled: bool,
    #[default] loading: bool,
    #[default(true)] clearable: bool,
    #[default]
    #[into]
    filter: Option<VkComboboxFilter>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-combobox disabled=(disabled) loading=(loading) clearable=((!clearable).then_some("false")) filter=(filter.map(VkComboboxFilter::as_str)) (attrs)>(child)</vk-combobox>
    })
}
