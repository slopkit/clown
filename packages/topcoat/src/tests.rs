use topcoat::{
    asset::{AssetConfig, Manifest, ManifestEntry},
    context::Cx,
    view::{ViewExt, attributes, view},
};

use super::*;
use crate::components::{
    vk_badge::{VkBadgeVariant, vk_badge},
    vk_button::{VkButtonType, VkButtonVariant, vk_button},
};

/// Every asset this crate references, as `(asset, fake bundled filename)`.
fn all_assets() -> Vec<(Asset, String)> {
    let mut assets = vec![(generated::STYLESHEET, "slopkit-ui.css".to_owned())];
    for (n, script) in generated::CLASSIC_SCRIPTS.iter().enumerate() {
        assets.push((*script, format!("classic-{n}.js")));
    }
    for (n, module) in generated::MODULES.iter().enumerate() {
        assets.push((module.asset, format!("module-{n}.js")));
    }
    for (n, face) in generated::FONT_FACES.iter().enumerate() {
        assets.push((face.file, format!("font-{n}.woff2")));
    }
    for theme in Theme::ALL {
        assets.push((theme.stylesheet(), format!("theme-{}.css", theme.as_str())));
    }
    assets
}

/// A context whose asset catalog resolves every asset under `/assets`.
fn cx() -> Cx {
    let manifest = Manifest {
        version: 1,
        assets: all_assets()
            .into_iter()
            .map(|(asset, file)| ManifestEntry {
                id: asset.id(),
                file,
                hash: String::new(),
                content_type: String::from("text/plain"),
            })
            .collect(),
    };
    Cx::new().with(AssetConfig::hosted_at("/assets", manifest))
}

async fn render(cx: &Cx, view: impl View) -> String {
    view.first().await.unwrap().render(cx)
}

fn module(specifier: &str) -> &'static generated::Module {
    &generated::MODULES[module_index(specifier).unwrap_or_else(|| panic!("{specifier} is bundled"))]
}

#[test]
fn modules_are_sorted_for_lookup() {
    assert!(
        generated::MODULES
            .windows(2)
            .all(|pair| pair[0].specifier < pair[1].specifier)
    );
    assert!(module_index(ALL_MODULES).is_some());
}

#[test]
fn every_module_is_reachable_from_the_entry() {
    let all = reachable(&[module_index(ALL_MODULES).unwrap()]);
    let category_entries = generated::MODULES
        .iter()
        .filter(|module| !module.specifier["@slopkit/".len()..].contains('/'))
        .count();
    // vk-all.js reaches everything except the category entry files it does not import.
    assert!(all.len() + category_entries >= generated::MODULES.len());
}

#[test]
fn import_map_covers_only_what_an_entry_imports() {
    let forms = reachable(&[module_index("@slopkit/forms.js").unwrap()]);
    let map = import_map(&forms, |_| String::from("/x.js"));
    assert!(map.contains("\"@slopkit/forms/vk-input.js\":\"/x.js\""));
    assert!(map.contains("\"@slopkit/core/vk-base.js\""));
    assert!(!map.contains("@slopkit/charts/"));
}

#[test]
fn dompurify_is_vendored() {
    let url_safe = module("@slopkit/core/vk-url-safe.js");
    assert!(
        url_safe
            .deps
            .contains(&module_index("@slopkit/vendor/dompurify/purify.es.js").unwrap())
    );
}

#[test]
fn json_strings_cannot_close_the_script() {
    let mut out = String::new();
    push_json_string(&mut out, "</script>\"\\");
    assert_eq!(out, concat!(r#"""#, r"\u003c/script\u003e", r#"\"\\""#));
}

#[test]
fn themes_include_community() {
    assert!(Theme::ALL.contains(&Theme::Community));
    assert_eq!(Theme::Community.as_str(), "community");
}

#[tokio::test]
async fn head_emits_local_assets_only() {
    let cx = cx();
    let cx = &cx;
    let html = render(
        cx,
        view! { head(theme: Theme::Community, modules: &["@slopkit/forms.js"], nonce: Some("n0")) },
    )
    .await;

    assert!(
        html.starts_with(r#"<link rel="stylesheet" href="/assets/slopkit-ui.css">"#),
        "{html}"
    );
    assert!(
        html.contains(r#"href="/assets/theme-community.css""#),
        "{html}"
    );
    assert!(
        html.contains("@font-face{font-family:'Schibsted Grotesk'"),
        "{html}"
    );
    assert!(
        html.contains(r#"<script type="importmap" nonce="n0">{"imports":{"#),
        "{html}"
    );
    assert!(
        html.contains(r#"<script type="module" src="/assets/module-"#),
        "{html}"
    );
    assert!(
        !html.contains("modulepreload"),
        "only what `blocking` imports is preloaded: {html}"
    );
    assert!(
        !html.contains("http"),
        "head must not reference remote URLs: {html}"
    );
    let stylesheet = html.find("rel=\"stylesheet\"").unwrap();
    let first_script = html.find("<script").unwrap();
    assert!(stylesheet < first_script);
}

#[tokio::test]
async fn head_render_blocks_the_chrome_before_the_other_modules() {
    let cx = cx();
    let cx = &cx;
    let html = render(
        cx,
        view! {
            head(
                modules: &["@slopkit/forms.js"],
                blocking: &["@slopkit/navigation/vk-navbar.js", "@slopkit/media/vk-avatar.js"],
            )
        },
    )
    .await;

    let navbar = module_index("@slopkit/navigation/vk-navbar.js").unwrap();
    let avatar = module_index("@slopkit/media/vk-avatar.js").unwrap();
    let forms = module_index("@slopkit/forms.js").unwrap();
    let tag = |n: usize, blocking: bool| {
        let extra = if blocking {
            r#" blocking="render""#
        } else {
            r#" fetchpriority="low""#
        };
        format!(r#"<script type="module" src="/assets/module-{n}.js"{extra}></script>"#)
    };
    let import_map = html.find(r#"type="importmap""#).unwrap();
    let navbar_at = html.find(&tag(navbar, true)).expect(&html);
    let avatar_at = html.find(&tag(avatar, true)).expect(&html);
    let forms_at = html.find(&tag(forms, false)).expect(&html);
    assert!(
        import_map < navbar_at && navbar_at < avatar_at && avatar_at < forms_at,
        "{html}"
    );
    // The import map covers what the blocking modules import, too.
    assert!(
        html.contains(r#""@slopkit/navigation/vk-navbar.js":"#),
        "{html}"
    );
    assert!(html.contains(r#""@slopkit/core/vk-base.js":"#), "{html}");
}

#[tokio::test]
async fn head_preloads_what_the_blocking_modules_import() {
    let cx = cx();
    let cx = &cx;
    let html = render(
        cx,
        view! { head(blocking: &["@slopkit/forms/vk-button.js"], nonce: Some("n0")) },
    )
    .await;

    let index = |specifier: &str| module_index(specifier).unwrap();
    let preload =
        |n: usize| format!(r#"<link rel="modulepreload" href="/assets/module-{n}.js" nonce="n0">"#);
    let import_map = html.find(r#"type="importmap""#).unwrap();
    let button = html.find(r#" blocking="render""#).unwrap();
    for specifier in ["@slopkit/core/vk-base.js", "@slopkit/core/vk-utils.js"] {
        let at = html.find(&preload(index(specifier))).expect(&html);
        // After the import map: a browser may ignore a map that follows a preload.
        assert!(import_map < at && at < button, "{html}");
    }
    assert!(!html.contains(&preload(index("@slopkit/forms/vk-button.js"))));
    assert!(!html.contains(&preload(index(ALL_MODULES))));
}

#[tokio::test]
async fn head_rejects_unknown_blocking_modules() {
    let cx = cx();
    let cx = &cx;
    let error = view! { head(blocking: &["@slopkit/nope.js"]) }
        .first()
        .await
        .unwrap_err();
    assert!(
        error
            .to_string()
            .contains("unknown module `@slopkit/nope.js`")
    );
}

#[tokio::test]
async fn head_rejects_unknown_modules() {
    let cx = cx();
    let cx = &cx;
    let error = view! { head(modules: &["@slopkit/nope.js"]) }
        .first()
        .await
        .unwrap_err();
    assert!(
        error
            .to_string()
            .contains("unknown module `@slopkit/nope.js`")
    );
}

#[tokio::test]
async fn wrappers_render_typed_props_and_passthrough_attributes() {
    let cx = Cx::new();
    let cx = &cx;
    let html = render(
        cx,
        view! {
            vk_button(
                variant: VkButtonVariant::Primary,
                r#type: VkButtonType::Submit,
                disabled: true,
                attrs: attributes! { name="intent" value="publish" },
                "Publish"
            )
            vk_badge(variant: VkBadgeVariant::Success, dot: true, "Online")
            vk_badge("Plain")
        },
    )
    .await;

    assert!(html.contains("<vk-button"), "{html}");
    for expected in [
        r#"variant="primary""#,
        r#"type="submit""#,
        r#"disabled="""#,
        r#"name="intent""#,
        r#"value="publish""#,
        ">Publish</vk-button>",
        r#"variant="success""#,
        r#"dot="""#,
        "<vk-badge>Plain</vk-badge>",
    ] {
        assert!(html.contains(expected), "missing {expected}: {html}");
    }
    assert!(
        !html.contains("size="),
        "unset enum props are omitted: {html}"
    );
}

#[tokio::test]
async fn color_mode_renders_on_html() {
    let cx = Cx::new();
    let cx = &cx;
    let dark = render(
        cx,
        view! { <html data-vk-theme=(ColorMode::Dark.as_str())></html> },
    )
    .await;
    assert_eq!(dark, r#"<html data-vk-theme="dark"></html>"#);
    let system = render(
        cx,
        view! { <html data-vk-theme=(ColorMode::System.as_str())></html> },
    )
    .await;
    assert_eq!(system, "<html></html>");
}
