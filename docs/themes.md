# Theme Customization

SlopKit UI uses CSS custom properties for theming. All components reference `var(--vk-*)` tokens.

## Default Tokens

```css
:root {
  /* Colors */
  --vk-color-primary: #3b82f6;
  --vk-color-primary-hover: #2563eb;
  --vk-color-primary-light: #93bbfd;
  --vk-color-surface: #ffffff;
  --vk-color-surface-alt: #f3f4f6;
  --vk-color-surface-hover: #e5e7eb;
  --vk-color-text: #111827;
  --vk-color-text-secondary: #6b7280;
  --vk-color-text-muted: #9ca3af;
  --vk-color-border: #e5e7eb;
  --vk-color-border-strong: #d1d5db;
  --vk-color-success: #10b981;
  --vk-color-warning: #f59e0b;
  --vk-color-danger: #ef4444;
  --vk-color-info: #3b82f6;
  --vk-color-overlay: rgba(0, 0, 0, 0.4);

  /* Typography */
  --vk-font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --vk-font-mono: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;

  /* Spacing */
  --vk-spacing-xs: 0.25rem;
  --vk-spacing-sm: 0.5rem;
  --vk-spacing-md: 1rem;
  --vk-spacing-lg: 1.5rem;
  --vk-spacing-xl: 2rem;

  /* Radius */
  --vk-radius-sm: 0.25rem;
  --vk-radius-md: 0.5rem;
  --vk-radius-lg: 0.75rem;
  --vk-radius-full: 9999px;
}
```

## Customizing

Override any token at `:root` after importing the theme:

```css
:root {
  --vk-color-primary: #8b5cf6;
  --vk-color-primary-hover: #7c3aed;
  --vk-font-family: 'Inter', system-ui, sans-serif;
  --vk-radius-md: 0.375rem;
}
```

## Dark Mode

Dark mode activates automatically via `prefers-color-scheme`.
Toggle manually:

```js
import { setTheme, getTheme } from '@slopkit-ui/core/vk-theme.js';

setTheme('dark');   // force dark
setTheme('light');  // force light
setTheme('auto');   // follow system preference
```

Or via HTML attribute:

```html
<html data-vk-theme="dark">
```
