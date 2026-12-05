# UI Component Showcase

A polished, single-page demo website showcasing common web interface components. Built entirely with plain HTML, CSS, and vanilla JavaScript — no frameworks, no dependencies, no build step.

## Features

- **Typography:** Headings (h1–h6), text styles (bold, italic, underline, strikethrough, mark), inline and block code with copy button, blockquote with citation, ordered/unordered lists, text links, keyboard shortcuts (kbd), and small print.
- **Buttons:** Primary, Secondary, Outline, Ghost, Danger, Disabled, Loading (with spinner), Icon-only (toggleable heart), and With-icon variants. Three sizes (small, medium, large) plus a full-width button. Toast notifications on click.
- **Sliders:** Basic single-handle, Size-controlled box, Dual-range (price) selector with locked handles, and RGB Colour mixer with hex copy.
- **Forms:** Complete sign-up form with name, email, password (with strength meter and show/hide), age, country dropdown, date of birth, bio with character counter, interest checkboxes, plan radio cards, newsletter toggle switch, image file upload, and terms checkbox. Full client-side validation with error messages.
- **Feedback:** Info/Success/Warning/Error alerts (closeable), animated progress bar with ARIA, three spinner sizes, coloured badges, notification bell, skeleton loader with shimmer, CSS tooltips, and a shared toast notification system.
- **Interactive:** Tabbed panels with keyboard navigation (arrows, Home, End), collapsible accordion (single-open), modal dialog (full focus trap, Escape, backdrop click, ARIA), dropdown menu (keyboard nav, close on outside click), and a responsive carousel (auto-play, swipe, pause/play, dot indicators).
- **Cards:** Filterable grid of 6 cards with gradient images, category badges, author/date footers, hover lift effect, and fade transitions on filter.
- **Data:** Sortable, searchable employee table with formatted currency, status badges, column sorting with arrows, and zebra-striped rows.

## How to Run

1. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
2. That's it — nothing to install, no server required.

## Project Structure

| File | Purpose |
|---|---|
| `index.html` | All page markup — header, 8 component sections, footer, modal |
| `css/styles.css` | Complete stylesheet: design system variables, all component styles, responsive rules, animations |
| `js/main.js` | All interactive behaviour: theme toggle, navigation, every component's JavaScript |
| `README.md` | This file — project description and usage instructions |
| `.gitignore` | Ignores `.DS_Store`, `Thumbs.db`, `.vscode/`, `.idea/` |

## Tech

- **HTML5** — semantic markup, ARIA roles/attributes for accessibility
- **CSS3** — custom properties (CSS variables), grid, flexbox, transitions, keyframe animations, responsive design
- **JavaScript (ES6+)** — event listeners, DOM manipulation, `localStorage`, clipboard API, `matchMedia`
- **Zero dependencies** — no React, Vue, jQuery, npm, or CDN links

## Accessibility

- `lang="en"` on `<html>`, meaningful `<title>` and `<meta description>`
- "Skip to content" link, visible on focus
- Semantic heading hierarchy (h1 → h2 → h3)
- Every input has a connected `<label>`
- `aria-label`, `aria-selected`, `aria-expanded`, `aria-controls`, `aria-valuenow`, `aria-sort`, `aria-live` used throughout
- `role="dialog"`, `role="tablist"`, `role="tab"`, `role="tabpanel"`, `role="progressbar"`, `role="switch"`, `role="radiogroup"`, `role="menu"`, `role="menuitem"`, `role="tab"`
- Keyboard navigation: full tab order, arrow keys for tabs/dropdowns/carousel, Escape to close modals/dropdowns/tooltips
- Focus-visible outlines (2px primary colour, 2px offset)
- High contrast text (≥ 4.5:1) in both light and dark themes
- `prefers-reduced-motion` respected: all animations/transitions reduced to near-zero, carousel does not auto-play

## Live Demo

This site can be published with **GitHub Pages**:

1. Go to **Settings** → **Pages** in your repository.
2. Under **Source**, select your branch (e.g., `main`).
3. Set the folder to `/ (root)`.
4. Click **Save** — your live link will appear within a couple of minutes.

## License

MIT License — feel free to copy, modify, and use any component in your own projects.
