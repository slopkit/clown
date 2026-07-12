# vk-fieldset

forms · `packages/components/forms/vk-fieldset.js`

Grouped form fields with legend and error.

## attrs
label: string — Legend text
description: string
error: string

## slots
default — Main content

## example

<vk-fieldset label="Shipping address" description="Where should we send your order?"> <vk-input label="Street" name="street"></vk-input> <vk-select label="Country" name="country" options="US,CA,UK"></vk-select> </vk-fieldset> <vk-fieldset label="Notifications"> <vk-switch checked>Email updates</vk-switch> <vk-checkbox>SMS alerts</vk-checkbox> </vk-fieldset>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
