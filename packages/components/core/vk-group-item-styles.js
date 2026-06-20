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

export const groupButtonStyles = `
  ${flatTarget('button')}

  :host([data-vk-group-item]) button:active {
    transform: none;
  }
`;

export const groupFieldStyles = flatTarget('.wrapper');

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
