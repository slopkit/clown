//! `<vk-mermaid>` from SlopKit UI (`packages/components/charts/vk-mermaid.js`).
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

/// Values of the `theme` attribute of [`vk_mermaid`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMermaidTheme {
    /// `theme="auto"` (the element's default)
    Auto,
    /// `theme="zinc-light"`
    ZincLight,
    /// `theme="zinc-dark"`
    ZincDark,
    /// `theme="tokyo-night"`
    TokyoNight,
    /// `theme="tokyo-night-storm"`
    TokyoNightStorm,
    /// `theme="tokyo-night-light"`
    TokyoNightLight,
    /// `theme="catppuccin-mocha"`
    CatppuccinMocha,
    /// `theme="catppuccin-latte"`
    CatppuccinLatte,
    /// `theme="nord"`
    Nord,
    /// `theme="nord-light"`
    NordLight,
    /// `theme="dracula"`
    Dracula,
    /// `theme="github-light"`
    GithubLight,
    /// `theme="github-dark"`
    GithubDark,
    /// `theme="solarized-light"`
    SolarizedLight,
    /// `theme="solarized-dark"`
    SolarizedDark,
    /// `theme="one-dark"`
    OneDark,
}

impl VkMermaidTheme {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Auto => "auto",
            Self::ZincLight => "zinc-light",
            Self::ZincDark => "zinc-dark",
            Self::TokyoNight => "tokyo-night",
            Self::TokyoNightStorm => "tokyo-night-storm",
            Self::TokyoNightLight => "tokyo-night-light",
            Self::CatppuccinMocha => "catppuccin-mocha",
            Self::CatppuccinLatte => "catppuccin-latte",
            Self::Nord => "nord",
            Self::NordLight => "nord-light",
            Self::Dracula => "dracula",
            Self::GithubLight => "github-light",
            Self::GithubDark => "github-dark",
            Self::SolarizedLight => "solarized-light",
            Self::SolarizedDark => "solarized-dark",
            Self::OneDark => "one-dark",
        }
    }
}

/// Values of the `mode` attribute of [`vk_mermaid`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMermaidMode {
    /// `mode="svg"` (the element's default)
    Svg,
    /// `mode="ascii"`
    Ascii,
}

impl VkMermaidMode {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Svg => "svg",
            Self::Ascii => "ascii",
        }
    }
}

/// Mermaid diagrams rendered with Craft's beautiful-mermaid library.
///
/// Renders `<vk-mermaid>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `theme: VkMermaidTheme` → `theme` (default `auto`) — Built-in theme or auto (SlopKit UI tokens)
/// - `mode: VkMermaidMode` → `mode` (default `svg`)
/// - `plain: bool` → `plain` — ASCII mode: use plain ASCII box drawing instead of Unicode
/// - `interactive: bool` → `interactive` — Enable hover tooltips on XY charts
///
/// # Attributes (through `attrs`)
///
/// `content`
///
/// # Slots
///
/// - `default` — Mermaid source when content attribute is omitted
///
/// # Markup
///
/// ```html
/// <vk-mermaid content="graph TD&#10;  A[Start] --> B{Decision}&#10;  B -->|Yes| C[Done]&#10;  B -->|No| D[Retry]"></vk-mermaid>
/// ```
#[component]
pub async fn vk_mermaid(
    cx: &Cx,
    #[default]
    #[into]
    theme: Option<VkMermaidTheme>,
    #[default]
    #[into]
    mode: Option<VkMermaidMode>,
    #[default] plain: bool,
    #[default] interactive: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-mermaid theme=(theme.map(VkMermaidTheme::as_str)) mode=(mode.map(VkMermaidMode::as_str)) plain=(plain) interactive=(interactive) (attrs)>(child)</vk-mermaid>
    })
}
