# vk-toast

feedback · `packages/components/feedback/vk-toast.js`

Toast notification container. Call .show() on the element.

## attrs
position: top-right|top-left|bottom-right|bottom-left

## slots
default — Main content

## events
vk-show — { message, variant }
vk-dismiss — {}

## example

<vk-toast id="toast"></vk-toast> <script> document.getElementById("toast").show("Done!", { variant: "success" }); </script>

## mentions

src · bundle · demo · docs(api,example,live,variants,init:toast) · docs-md · skill
