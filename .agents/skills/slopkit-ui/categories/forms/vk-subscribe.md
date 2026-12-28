# vk-subscribe

forms · `packages/components/forms/vk-subscribe.js`

Email sign-up. `variant="letter"` reads like the head of the email people will get, with a From row, the email field as its To row and an optional figure on the top rule; `variant="plain"` is a compact field and button. It checks the address, emits `vk-submit` and shows the `status` and `error` you set; it never sends a request.

## attrs
variant: letter|plain = letter
heading: string — Heading above the form (or use the heading slot)
text: string — One or two sentences under the heading (or use the text slot)
from-name: string — Sender name in the From row (letter)
from-address: string — Sender address in the From row (letter), in angle brackets after a name
placeholder: string — Placeholder of the email field; letter defaults to "your email address"
button-label: string = Subscribe
note: string — Small print under the form (or use the note slot)
frequency: bool — Shows a Right away / Once a day choice beside the button: a menu in the letter, two segments in plain
frequency-value: now|daily = daily — The chosen frequency; follows the reader's choice
status: idle|pending|sent = idle — Set `pending` while your request runs and `sent` when it succeeded
error: string — Error from your request, shown under the field; removed on the next edit or submit
sent-to: string — Address named in the sent message; defaults to the submitted one

## slots
figure — Image that stands on the letter's top rule
heading — Heading element, to pick its level
text — Text under the heading
note — Small print, e.g. with links
sent — Replaces the "Check your inbox" message; the "use another address" line stays

## events
vk-submit — { email: string, frequency: "now"|"daily"|null, website: string }: the address looks valid. `frequency` is null without the `frequency` attribute. A filled `website` is a bot: drop it, but answer as usual
vk-reset — {}: "use another address" was used; the form is already back, with the address selected

## example

<vk-subscribe heading="Get the next one by email" text="I write now and then." from-name="Wito" from-address="wito@example.com" note="You confirm by email first."><img slot="figure" src="portrait.png" alt=""></vk-subscribe> <vk-subscribe variant="plain" frequency button-label="Follow" note="New comments on this post only."></vk-subscribe>

## mentions

src · bundle · docs(api,example,live,variants,init:subscribe) · skill
