//! `POST /verify`: the sign-in form's target.

use serde::Deserialize;
use topcoat::{
    Result,
    context::Cx,
    router::{content::Form, href, page},
    view::{View, view},
};

use crate::components::{
    vk_alert::{VkAlertVariant, vk_alert},
    vk_badge::{VkBadgeVariant, vk_badge},
    vk_button::vk_button,
    vk_card::vk_card,
    vk_heading::vk_heading,
    vk_stack::{VkStackGap, vk_stack},
    vk_text::vk_text,
};

#[derive(Deserialize)]
pub(crate) struct SignIn {
    email: String,
    #[serde(default)]
    code: String,
    /// The submitter's `name="intent"` value.
    intent: String,
}

#[page(POST)]
pub(crate) async fn verify(cx: &Cx, Form(form): Form<SignIn>) -> Result<impl View> {
    let signed_in = form.intent == "sign-in" && form.code.len() == 6;
    let error = (form.intent == "sign-in" && !signed_in).then_some("Enter the six-digit code.");
    Ok(view! {
        if signed_in {
            vk_stack(gap: VkStackGap::Lg, attrs: topcoat::view::attributes! { style="padding-block: 3rem" },
                vk_alert(variant: VkAlertVariant::Success, "Signed in as " (form.email))
                vk_card(
                    vk_heading(attrs: topcoat::view::attributes! { level="2" }, "Welcome")
                    vk_text("Submitter: " vk_badge(variant: VkBadgeVariant::Info, (form.intent)))
                    vk_button(attrs: topcoat::view::attributes! { href=(href!(crate::home)) }, "Back")
                )
            )
        } else {
            if form.intent == "resend" {
                vk_alert(variant: VkAlertVariant::Info, attrs: topcoat::view::attributes! { style="margin-top: 3rem" },
                    "A new code is on its way to " (form.email.clone()) "."
                )
            }
            crate::sign_in(email: &form.email, error: error)
        }
    })
}
