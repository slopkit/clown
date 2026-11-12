export class VkPopover extends HTMLElement {
  open: boolean;
  placement: string;
  trigger: string;
  dismissible: boolean;
  anchorElement: Element | null;
  reposition(): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "vk-popover": VkPopover;
  }
}
