# Keyboard focus indicators

Issue #241. Keyboard users need a visible indicator on whichever element has focus (WCAG 2.4.7).

## How it works

`src/styles/globals.css` has a global `:focus-visible` rule in the base layer:

```css
:focus-visible {
  outline: 2px solid var(--color-focus-ring) !important;
  outline-offset: 2px;
}
```

- The ring uses `--color-focus-ring`, which is defined for light and dark themes in `src/styles/tokens.css`.
- `:focus-visible` matches keyboard focus, so mouse clicks do not show the ring.
- `!important` is required. Many inputs and buttons use `focus:outline-none` (Tailwind), which would otherwise win over a base rule.

## Guidance for components

- Do not remove focus styling without replacing it. Avoid `outline-none` unless you add another visible focus style.
- Components with their own focus style (for example `.btn-primary` box-shadow and `.input:focus`) keep it. The global ring also applies on top.
- Test by tabbing through the page with the keyboard. Each interactive element should show a ring.

## Tests

`src/test/focus-indicator.test.ts` checks that the global rule exists in the base layer and that the focus-ring token is defined in both themes.
