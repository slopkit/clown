/**
 * Shadow styles for controls placed inside vk-item-group.
 * Item group sets data-vk-group-item and data-vk-group-dir on slotted hosts.
 */

function corners(target, dir, corner) {
  return `:host([data-vk-group-item="${corner}"][data-vk-group-dir="${dir}"]) ${target}`;
}

function hostCorners(dir, corner) {
  return `:host([data-vk-group-item="${corner}"][data-vk-group-dir="${dir}"])`;
}

function flatTarget(target) {
  return `
    :host([data-vk-group-item]) ${target} {
      border-radius: 0;
      box-shadow: none;
    }

    ${corners(target, 'horizontal', 'only')},
    ${corners(target, 'horizontal', 'first')} {
      border-top-left-radius: var(--vk-radius-md);
      border-bottom-left-radius: var(--vk-radius-md);
    }

    ${corners(target, 'horizontal', 'only')},
    ${corners(target, 'horizontal', 'last')} {
      border-top-right-radius: var(--vk-radius-md);
      border-bottom-right-radius: var(--vk-radius-md);
    }

    ${corners(target, 'vertical', 'only')},
    ${corners(target, 'vertical', 'first')} {
      border-top-left-radius: var(--vk-radius-md);
      border-top-right-radius: var(--vk-radius-md);
    }

    ${corners(target, 'vertical', 'only')},
    ${corners(target, 'vertical', 'last')} {
      border-bottom-left-radius: var(--vk-radius-md);
      border-bottom-right-radius: var(--vk-radius-md);
    }
  `;
}

/** Group styles for a button-like target (`button`, `.btn`, …). */
export function groupButtonStylesFor(target) {
  return `
  ${flatTarget(target)}

  :host([data-vk-group-item]) ${target}:active {
    transform: none;
  }

  :host([data-vk-group-item][data-vk-group-dir="horizontal"]) ${target} {
    height: 100%;
  }
`;
}

export const groupButtonStyles = groupButtonStylesFor('button');

export const groupFieldStyles = flatTarget('.wrapper');

/** Hide captions in horizontal groups so adjacent controls share one row height. */
export const groupLabeledFieldStyles = `
  :host([data-vk-group-item][data-vk-group-dir="horizontal"]) label,
  :host([data-vk-group-item][data-vk-group-dir="horizontal"]) .hint,
  :host([data-vk-group-item][data-vk-group-dir="horizontal"]) [part="hint"],
  :host([data-vk-group-item][data-vk-group-dir="horizontal"]) ::slotted([slot="label"]),
  :host([data-vk-group-item][data-vk-group-dir="horizontal"]) ::slotted([slot="hint"]) {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;

export const groupHostStyles = `
  :host([data-vk-group-item]) {
    min-width: 0;
  }
`;

export const groupBadgeStyles = `
  :host([data-vk-group-item]) {
    border-radius: 0;
    box-shadow: none;
  }

  ${hostCorners('horizontal', 'only')},
  ${hostCorners('horizontal', 'first')} {
    border-top-left-radius: var(--vk-radius-md);
    border-bottom-left-radius: var(--vk-radius-md);
  }

  ${hostCorners('horizontal', 'only')},
  ${hostCorners('horizontal', 'last')} {
    border-top-right-radius: var(--vk-radius-md);
    border-bottom-right-radius: var(--vk-radius-md);
  }

  ${hostCorners('vertical', 'only')},
  ${hostCorners('vertical', 'first')} {
    border-top-left-radius: var(--vk-radius-md);
    border-top-right-radius: var(--vk-radius-md);
  }

  ${hostCorners('vertical', 'only')},
  ${hostCorners('vertical', 'last')} {
    border-bottom-left-radius: var(--vk-radius-md);
    border-bottom-right-radius: var(--vk-radius-md);
  }
`;
