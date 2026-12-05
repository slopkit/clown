//! `<vk-file-input>` from SlopKit UI (`packages/components/forms/vk-file-input.js`).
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

/// Values of the `variant` attribute of [`vk_file_input`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkFileInputVariant {
    /// `variant="zone"` (the element's default)
    Zone,
    /// `variant="inline"`
    Inline,
}

impl VkFileInputVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Zone => "zone",
            Self::Inline => "inline",
        }
    }
}

/// File picker over a real `<input type="file">`: a drag-and-drop zone, or a one-line `inline` strip. Selected files are listed as rows (name, size, progress, done or error, remove). Server-rendered forms: slot a native `<input type="file" name>` and it posts without JS. With `upload-url` it uploads each file itself (XHR, per-file progress; fires cancelable `vk-upload` first, see vk-markdown-editor). Otherwise drive the rows from JS: `addFile(file, {state, progress})` returns an id; `setProgress(id, percent)`, `setFileState(id, state, message)`, `removeFile(id)`, `clear()`, `browse()`; `files` and `entries` read the list. Cancel `vk-change` to take over listing yourself.
///
/// Renders `<vk-file-input>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkFileInputVariant` → `variant` (default `zone`) — `inline`: a one-line strip with the rows beside it
/// - `multiple: bool` → `multiple`
/// - `disabled: bool` → `disabled`
///
/// # Attributes (through `attrs`)
///
/// `accept`, `label`, `upload-url`, `upload-field`
///
/// # Slots
///
/// - `default` — Optional native `<input type="file" name>` (posts with the form; primary path for server-rendered forms)
///
/// # Events
///
/// - `vk-change` — { files: File[], file: File } — cancelable: preventDefault() and the component neither lists nor uploads them
/// - `vk-upload` — Cancelable, before each `upload-url` upload: { file, reject(message), respondWith(promise), progress(percent), signal }
/// - `vk-uploaded` — { id: string, file: File, url: string, response: object }
/// - `vk-file-remove` — { id: string, file: File, state: string } — the user removed a row (an in-flight upload is aborted)
///
/// # Markup
///
/// ```html
/// <vk-file-input accept=".json,.csv" label="Drop JSON or CSV"><input type="file" name="data" accept=".json,.csv"></vk-file-input>
/// <vk-file-input variant="inline" accept="image/*" multiple upload-url="/uploads" label="Drop images here or browse"></vk-file-input>
/// ```
#[component]
pub async fn vk_file_input(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkFileInputVariant>,
    #[default] multiple: bool,
    #[default] disabled: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-file-input variant=(variant.map(VkFileInputVariant::as_str)) multiple=(multiple) disabled=(disabled) (attrs)>(child)</vk-file-input>
    })
}
