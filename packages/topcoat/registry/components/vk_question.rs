//! `<vk-question>` from SlopKit UI (`packages/components/communication/vk-question.js`).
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

/// One question that waits for a person: what an agent or a process wants to know, the answers to choose from, and room for a note. The arrow keys move through the answers and Enter in the note sends. It only emits events; set `pending` while the answer is on its way. `options` is also a property that takes an array, and `reset()` forgets the choice and the note.
///
/// Renders `<vk-question>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `free: bool` → `free` — A note alone is an answer too, and a choice can be taken back. Without options it always is
/// - `pending: bool` → `pending` — The answer is on its way
/// - `readonly: bool` → `readonly` — The reader may see the question, but not answer it
/// - `quiet: bool` → `quiet` — Waits for somebody else, so it does not stand out
///
/// # Attributes (through `attrs`)
///
/// `heading`, `options`, `value`, `note-label`, `submit-label`, `label`
///
/// # Slots
///
/// - `lead` — The coloured line at the top: who asks whom
/// - `default` — What one has to know to answer
/// - `foot` — Replaces the text field and the button when `readonly`
///
/// # Events
///
/// - `vk-answer` — { value: string, note: string } value is empty when the note is the answer
/// - `vk-change` — { value: string }
///
/// # Markup
///
/// ```html
/// <vk-question heading="Which database?" value="postgres" options='[{"value":"postgres","label":"PostgreSQL","detail":"Runs here already.","hint":"recommended"},{"value":"sqlite","label":"SQLite"}]'><span slot="lead">The planner asks you</span></vk-question>
/// ```
#[component]
pub async fn vk_question(
    cx: &Cx,
    #[default] free: bool,
    #[default] pending: bool,
    #[default] readonly: bool,
    #[default] quiet: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-question free=(free) pending=(pending) readonly=(readonly) quiet=(quiet) (attrs)>(child)</vk-question>
    })
}
