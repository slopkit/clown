//! `<vk-table>` from SlopKit UI (`packages/components/data-display/vk-table.js`).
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

/// Data table from JSON columns and rows.
///
/// Renders `<vk-table>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `striped: bool` → `striped` — Alternate row background stripes
/// - `striped_cols: bool` → `striped-cols` — Alternate column background stripes
/// - `hover: bool` → `hover`
/// - `sortable: bool` → `sortable` — Clickable column headers with sort affordance
/// - `stack_sm: bool` → `stack-sm` — Stack rows as labeled cards when narrower than --vk-table-stack-bp
///
/// # Attributes (through `attrs`)
///
/// `columns`, `rows`, `caption`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-sort` — { key: string, dir: "asc"|"desc" }
///
/// # Markup
///
/// ```html
/// <vk-table striped striped-cols hover stack-sm columns="Name,Role" rows='[{"Name":"Ada","Role":"Engineer"}]'> </vk-table>
/// ```
#[component]
pub async fn vk_table(
    cx: &Cx,
    #[default] striped: bool,
    #[default] striped_cols: bool,
    #[default] hover: bool,
    #[default] sortable: bool,
    #[default] stack_sm: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-table striped=(striped) striped-cols=(striped_cols) hover=(hover) sortable=(sortable) stack-sm=(stack_sm) (attrs)>(child)</vk-table>
    })
}
