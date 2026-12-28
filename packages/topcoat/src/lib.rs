#![doc = include_str!("../README.md")]

#[rustfmt::skip]
mod generated;

#[path = "../registry/components/mod.rs"]
#[allow(missing_docs)]
pub mod components;

use std::fmt::Write as _;

use topcoat::{
    Error, Result,
    asset::{Asset, asset_config},
    context::Cx,
    view::{Unescaped, View, component, view},
};

pub use generated::Theme;

/// The module that defines every component, and what [`head`] loads by default.
pub const ALL_MODULES: &str = "@slopkit/vk-all.js";

/// The color mode set on `<html data-vk-theme>`.
///
/// Every [`Theme`] carries light and dark values. Render the mode on the root
/// element, where the stylesheets read it:
///
/// ```ignore
/// view! { <html data-vk-theme=(ColorMode::Dark.as_str())>(slot)</html> }
/// ```
///
/// [`ColorMode::System`] renders no attribute, so the page follows
/// `prefers-color-scheme`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum ColorMode {
    /// `data-vk-theme="light"`.
    Light,
    /// `data-vk-theme="dark"`.
    Dark,
    /// No attribute: follow the operating system's preference.
    #[default]
    System,
}

impl ColorMode {
    /// The attribute value, or `None` for [`ColorMode::System`].
    #[must_use]
    pub const fn as_str(self) -> Option<&'static str> {
        match self {
            Self::Light => Some("light"),
            Self::Dark => Some("dark"),
            Self::System => None,
        }
    }
}

/// Loads SlopKit UI: the stylesheet, a palette, the bundled fonts, the
/// breakpoint script, the import map and the component modules. Place it in
/// `<head>`.
///
/// Every file is bundled in this crate and served through Topcoat's asset
/// bundler, so the page fetches nothing from a CDN. Register the bundle on the
/// router with `.assets(AssetBundle::load()?)` and run `topcoat asset bundle`
/// (or `topcoat dev`) as for any other asset.
///
/// - `theme`: the palette to load after the base stylesheet. Without one the
///   base tokens apply.
/// - `stylesheet`: your own CSS (for example a theme installed with
///   `topcoat ui init`), loaded after the palette so its tokens win.
/// - `modules`: the `@slopkit/…` modules to load. Defaults to
///   [`ALL_MODULES`]; pass category modules such as `"@slopkit/forms.js"` to
///   load less. The import map covers what they import, nothing more. They
///   load with `fetchpriority="low"`, behind everything the first paint needs.
/// - `blocking`: modules the page must not paint without, loaded with
///   `blocking="render"` before `modules`: the site chrome, such as
///   `"@slopkit/navigation/vk-navbar.js"` and what sits in its actions slot.
///   Without them every navigation paints the chrome un-upgraded and the
///   cross-document view transition fades into that, so the header jumps and
///   blinks. What they import is preloaded. Keep it to the chrome; each one
///   delays the first paint.
/// - `nonce`: a CSP nonce for the inline `<style>` and import map and the scripts.
///
/// The stylesheet loads before any script, so server-rendered markup is styled
/// on first paint, the `blocking` modules define their elements before it, and
/// form controls that wrap a native `<input>`, `<button>` or `<a>` stay usable
/// before the modules load and without JavaScript.
///
/// # Errors
///
/// Returns an error if `modules` or `blocking` names a module this crate does
/// not bundle.
///
/// # Panics
///
/// Panics if no asset bundle is registered on the router, or if the bundle
/// was built from a different binary.
// The props struct `#[component]` derives repeats the documented parameters.
#[allow(missing_docs)]
#[component]
pub async fn head(
    cx: &Cx,
    #[default]
    #[into]
    theme: Option<Theme>,
    #[default]
    #[into]
    stylesheet: Option<Asset>,
    #[default(&[ALL_MODULES])] modules: &[&str],
    #[default] blocking: &[&str],
    #[default] nonce: Option<&str>,
) -> Result<impl View> {
    let blocking = module_indices(blocking)?;
    let entries = module_indices(modules)?;
    let all: Vec<usize> = blocking.iter().chain(&entries).copied().collect();
    let import_map = import_map(&reachable(&all), |asset| {
        asset_config(cx).resolve(cx, asset)
    });
    let font_faces = font_face_css(|asset| asset_config(cx).resolve(cx, asset));
    let assets = |indices: &[usize]| -> Vec<Asset> {
        indices
            .iter()
            .map(|&index| generated::MODULES[index].asset)
            .collect()
    };
    // What the `blocking` modules import, preloaded so the first paint does not
    // wait for a second round trip.
    let preloads: Vec<usize> = reachable(&blocking)
        .into_iter()
        .filter(|index| !blocking.contains(index))
        .collect();
    let preload_assets = assets(&preloads);
    let blocking_assets = assets(&blocking);
    let entry_assets = assets(&entries);

    Ok(view! {
        <link rel="stylesheet" href=(generated::STYLESHEET)>
        if let Some(theme) = theme {
            <link rel="stylesheet" href=(theme.stylesheet()) data-vk-palette=(theme.as_str())>
        }
        if let Some(stylesheet) = stylesheet {
            <link rel="stylesheet" href=(stylesheet)>
        }
        <style nonce=(nonce)>(Unescaped::new_unchecked(font_faces))</style>
        for script in generated::CLASSIC_SCRIPTS {
            <script src=(*script) nonce=(nonce)></script>
        }
        <script type="importmap" nonce=(nonce)>(Unescaped::new_unchecked(import_map))</script>
        for asset in preload_assets {
            <link rel="modulepreload" href=(asset) nonce=(nonce)>
        }
        for asset in blocking_assets {
            <script type="module" src=(asset) blocking="render" nonce=(nonce)></script>
        }
        for asset in entry_assets {
            <script type="module" src=(asset) fetchpriority="low" nonce=(nonce)></script>
        }
    })
}

/// The indices in [`generated::MODULES`] of module specifiers.
fn module_indices(specifiers: &[&str]) -> Result<Vec<usize>> {
    specifiers
        .iter()
        .map(|specifier| {
            module_index(specifier).ok_or_else(|| {
                Error::msg(format!(
                    "slopkit_ui::head: unknown module `{specifier}`; expected an `@slopkit/…` specifier such as `{ALL_MODULES}`"
                ))
            })
        })
        .collect()
}

/// The index in [`generated::MODULES`] of a module specifier.
fn module_index(specifier: &str) -> Option<usize> {
    generated::MODULES
        .binary_search_by(|module| module.specifier.cmp(specifier))
        .ok()
}

/// The modules reachable from `entries` through static and dynamic imports,
/// including the entries, in specifier order.
fn reachable(entries: &[usize]) -> Vec<usize> {
    let mut seen = vec![false; generated::MODULES.len()];
    let mut stack = entries.to_vec();
    while let Some(index) = stack.pop() {
        if !std::mem::replace(&mut seen[index], true) {
            stack.extend_from_slice(generated::MODULES[index].deps);
        }
    }
    seen.iter()
        .enumerate()
        .filter_map(|(index, &seen)| seen.then_some(index))
        .collect()
}

/// The import map for `modules`, mapping each specifier to its bundled URL.
fn import_map(modules: &[usize], url: impl Fn(Asset) -> String) -> String {
    let mut json = String::from("{\"imports\":{");
    for (n, &index) in modules.iter().enumerate() {
        let module = &generated::MODULES[index];
        if n > 0 {
            json.push(',');
        }
        push_json_string(&mut json, module.specifier);
        json.push(':');
        push_json_string(&mut json, &url(module.asset));
    }
    json.push_str("}}");
    json
}

/// `@font-face` rules for the bundled fonts.
fn font_face_css(url: impl Fn(Asset) -> String) -> String {
    let mut css = String::new();
    for face in generated::FONT_FACES {
        let _ = write!(
            css,
            "@font-face{{font-family:'{}';font-style:{};font-weight:{};font-display:{};src:url(\"{}\") format(\"woff2\");unicode-range:{}}}",
            face.family,
            face.style,
            face.weight,
            face.display,
            url(face.file).replace(['"', '\\', '<', '>'], ""),
            face.unicode_range,
        );
    }
    css
}

/// Appends `value` as a JSON string that is also safe inside a `<script>` element.
fn push_json_string(out: &mut String, value: &str) {
    out.push('"');
    for c in value.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '<' => out.push_str("\\u003c"),
            '>' => out.push_str("\\u003e"),
            '&' => out.push_str("\\u0026"),
            c if c.is_control() => {
                let _ = write!(out, "\\u{:04x}", u32::from(c));
            }
            c => out.push(c),
        }
    }
    out.push('"');
}

#[cfg(test)]
mod tests;
