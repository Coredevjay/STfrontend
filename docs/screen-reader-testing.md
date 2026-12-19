# Screen reader test script (NVDA and JAWS)

Issue #242. Automated checks (vitest, axe-style assertions) catch missing names and roles, but not how
a screen reader announces a component. Run this script manually before a release, or when a change
touches navigation, forms, dialogs, toasts or toggles.

## Setup

| Reader | Platform | Browser | Notes |
|---|---|---|---|
| NVDA (latest) | Windows | Chrome or Firefox | Use browse mode for reading, focus mode for forms. |
| JAWS (latest) | Windows | Chrome or Edge | Use the Virtual PC cursor for reading, forms mode for inputs. |

Run the app with `npm run dev` (port 3001) and sign in with a test account. Record the reader version and
browser version with each result.

## Checklist

For each item, note PASS or FAIL and the exact phrase announced. Any FAIL should become an issue.

1. **Landmarks and headings**
   - Header, main, navigation and footer are announced as landmarks (`D` / `Shift+D` in NVDA, `R` / `Shift+R` in JAWS).
   - Each page has one `h1`; headings can be listed with `H` (NVDA) or Insert+F6 (JAWS).
2. **Skip link and navigation**
   - The first Tab stop reveals a skip link that moves focus to main content.
   - "Main navigation" is announced for the header nav; the mega-menu trigger announces as a button with expanded/collapsed state.
3. **Disclosure buttons**
   - User menu and mobile menu buttons announce "expanded" or "collapsed" and change when toggled.
4. **Toggle buttons**
   - Wishlist button on a course page announces "Save to wishlist, toggle button, not pressed" and then
     "pressed" after activation. The name must not change between states.
5. **Forms**
   - Every input announces its label, its required state, and its error message after a failed submit
     (for example the gift checkout form and the review form).
   - Alt text validation in the review image upload announces the validation error.
6. **Live regions**
   - Toasts announce once, with title and description (success and error variants).
   - Route changes announce "Navigated to <page>" once per navigation.
   - Search results count updates are announced without moving focus.
7. **Dialogs**
   - Opening a dialog (for example the delete account confirmation) moves focus into it and announces its title.
   - Escape closes it and focus returns to the trigger.
8. **Images and icons**
   - Decorative icons are skipped. Course thumbnails announce a meaningful alt or nothing if decorative.
9. **Tables and lists**
   - Dashboard data tables announce column headers when moving between cells.

## Recording results

Add a short note to the PR that lists the reader, version, browser, and the checklist items that failed.
Do not mark items PASS without actually running the reader.
