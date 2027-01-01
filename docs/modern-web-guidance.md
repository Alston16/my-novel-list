# Modern Web Guidance log

What the modern-web-guidance plugin suggested for each component, what changed because of it, and whether it helped.

## Stage 2

### Colour theme
- **Guides:** `dark-mode`, `color`
- **What it changed:** The `color-scheme` meta tag as well as the CSS property, so the first paint isn't white in dark mode. Colours are swapped on `:root` only. Control borders use a darker colour than decorative lines, aiming for 3:1 contrast.
- **Did it help?** Yes. The meta tag and the border contrast rule are easy to miss. I skipped `light-dark()`: with no theme toggle, one media query does the same job in older browsers too.

### Text
- **Guide:** `typography`
- **What it changed:** Balanced headings, `pretty` paragraphs, a 60ch line limit, and a fluid heading size that mixes `rem` with `vw` so zoom still works. Buttons have a minimum height, not a fixed one.
- **Did it help?** Somewhat. Mostly a good checklist.

### Header navigation
- **Guide:** `navbar`
- **What it changed:** A labelled `<nav>` with plain links and no `menu` roles.
- **Did it help?** A little. Its collapsing menu and measuring script are for longer menus. This header has one or two links and simply wraps.

### Profile menu
- **Guide:** `viewport-aware-dropdowns`
- **What it changed:** A native `popover` opened with `popovertarget`, so Escape, outside clicks and focus need no JavaScript. No `role="menu"` or `aria-haspopup`, because it holds ordinary controls. Positioning rules sit inside `@supports`.
- **Fallbacks:** Without anchor positioning, it is pinned under the header on the right. Without popover, it shows in the page, so signing out still works. No polyfills.
- **Did it help?** Yes, the most of any guide here. It warned that `inset: auto` without `@supports` strands the popover in a corner. One catch: `navbar` and this guide disagree about browser support for anchor positioning, so I kept the fallback.
