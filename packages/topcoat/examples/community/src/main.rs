//! A server-rendered sign-in page built from `slopkit-ui` components, in the
//! Community theme's dark mode. Run it with `topcoat dev`.

mod components;
mod verify;

use components::{
    vk_badge::{VkBadgeVariant, vk_badge},
    vk_button::{VkButtonVariant, vk_button},
    vk_card::vk_card,
    vk_container::{VkContainerSize, vk_container},
    vk_heading::vk_heading,
    vk_input::vk_input,
    vk_otp::vk_otp,
    vk_stack::{VkStackDirection, VkStackGap, vk_stack},
    vk_text::{VkTextColor, vk_text},
};
use slopkit_ui::{ColorMode, Theme, head};
use topcoat::{
    Result,
    asset::{AssetBundle, RouterBuilderAssetExt},
    context::Cx,
    router::{Slot, href, layout, module_router, page},
    view::{View, attributes, component, view},
};

#[tokio::main]
async fn main() {
    let router = module_router!()
        .assets(AssetBundle::load().expect("run `topcoat asset bundle` or `topcoat dev` first"))
        .build();
    topcoat::start(router).await.unwrap();
}

#[layout]
async fn layout(cx: &Cx, slot: Slot<'_>) -> Result<impl View> {
    Ok(view! {
        <!DOCTYPE html>
        <html lang="en" data-vk-theme=(ColorMode::Dark.as_str())>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>"Clown on Topcoat"</title>
                head(theme: Theme::Community)
                topcoat::dev::script()
            </head>
            <body>
                vk_container(size: VkContainerSize::Sm, (slot))
            </body>
        </html>
    })
}

#[page]
async fn home(cx: &Cx) -> Result<impl View> {
    Ok(view! {
        sign_in(email: "")
    })
}

/// The sign-in card. `email` pre-fills the field after a failed attempt.
#[component]
pub(crate) async fn sign_in(
    cx: &Cx,
    email: &str,
    #[default] error: Option<&str>,
) -> Result<impl View> {
    Ok(view! {
        vk_stack(gap: VkStackGap::Lg, attrs: attributes! { style="padding-block: 3rem" },
            vk_stack(direction: VkStackDirection::Row, gap: VkStackGap::Sm,
                vk_badge(variant: VkBadgeVariant::Info, dot: true, "Server-rendered")
                vk_badge(variant: VkBadgeVariant::Success, "Works without JS")
                vk_badge(variant: VkBadgeVariant::Neutral, solid: true, "Community theme")
            )
            vk_card(
                vk_heading(attrs: attributes! { level="2" }, "Sign in")
                vk_text(color: VkTextColor::Secondary,
                    "We email you a six-digit code. Any code works in this example."
                )
                <form method="post" action=(href!(verify::verify))>
                    vk_stack(gap: VkStackGap::Md,
                        // Slotted native controls post without JavaScript, and
                        // password managers and autofill see them.
                        vk_input(attrs: attributes! { hint="We never share it." error=(error) },
                            <label slot="label" for="email">"Email"</label>
                            <input id="email" name="email" type="email" autocomplete="email"
                                value=(email) required="">
                        )
                        vk_otp(
                            <label slot="label" for="code">"Verification code"</label>
                            <input id="code" name="code" autocomplete="one-time-code"
                                inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required="">
                        )
                        vk_stack(direction: VkStackDirection::Row, gap: VkStackGap::Sm,
                            // The native <button> is the submitter, so `intent`
                            // is posted with or without JavaScript.
                            vk_button(variant: VkButtonVariant::Primary,
                                <button type="submit" name="intent" value="sign-in">"Sign in"</button>
                            )
                            vk_button(variant: VkButtonVariant::Secondary,
                                <button type="submit" name="intent" value="resend" formnovalidate="">
                                    "Resend code"
                                </button>
                            )
                        )
                    )
                </form>
            )
        )
    })
}
