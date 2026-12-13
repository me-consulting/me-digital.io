# Themes — ME Digital

The entire visual layer is **token-driven**: every colour, shadow, radius, spacing
value and the button glow lives as a CSS custom property in `src/styles.scss`.
Components reference `var(--…)` and never hard-code a value, so **re-skinning the
site means editing tokens, not components.**

---

## The four themes

Selected by `<html data-theme="…">`. All four are fully defined in `src/styles.scss`:

| Key         | Look                              | Base (page)      | Brand gradient             |
|-------------|-----------------------------------|------------------|----------------------------|
| `graphite`  | **Graphit & Signal (DEFAULT)** — cool graphite + one signal-teal accent, no glow | graphite `#0b0d11` | signal teal `#2dd4bf → #5eead4` (button IDENTICAL in both variants) |
| `graphite-light` | Same teal button on cool paper white (NOT cream); graphite footer band; deeper teal for text | paper `#fafaf9` | button = dark variant; stat-text ramp `#0f766e → #115e59` |
| `light`     | Warm copper / cream (legacy)      | cream `#f7f3ec`   | copper → amber             |
| `dark`      | Warm anthracite (legacy)          | near-black `#16130e` | brighter copper → amber |
| `gta`       | GTA VI / "sunset Vice City"       | dusk `#0a0612`    | magenta → orange → violet  |
| `gta-light` | Same neon, sunlit                 | lavender `#f6f1fb`| magenta → orange → violet  |

- `graphite` + `graphite-light` are the **current default family** — "Graphit &
  Signal": restraint instead of neon (no glow, no grid, no gradient text), one
  sharp accent, hairline borders, sharper radii, WCAG-AA-checked colour pairs.
- `light` + `dark` are the **original** warm-copper themes (parameter-only).
- `gta` + `gta-light` are the **neon try-out family** (parameter-only): a
  "sunset Vice City" look (not Rockstar's assets).
- ALL six stay fully defined — none was deleted; reach any of them with
  `?theme=<key>` (see below).

## How a theme is chosen (precedence, highest first)

1. **`?theme=` URL param** — `?theme=gta-light`, `?theme=dark`, … wins *for the
   session*. It is **non-destructive**: it does **not** overwrite the saved choice.
   (This is how the hidden legacy themes stay reachable.) See the no-flash script
   in `src/index.html`.
2. **Saved toggle choice** — `localStorage` key **`theme`**.
3. **OS `prefers-color-scheme`** — dark OS → `graphite`, light OS → `graphite-light`
   (mapped to the current default family).

The `<html data-theme>` is set by an **inline script in `src/index.html` *before
first paint***, so there is no theme flash on load.

## The toggle (moon/sun button in the nav)

`src/app/nav/nav.ts` is the single source of truth for what the toggle offers:

| Setting              | Value (current)            | What it controls                          |
|----------------------|----------------------------|-------------------------------------------|
| `INCLUDE_LEGACY`     | `false`                    | `true` → gta + legacy `light`/`dark` re-join the cycle |
| `THEMES`             | `['graphite', 'graphite-light']` | the themes the toggle cycles through |
| `DEFAULT_THEME`      | `'graphite'`               | first-visit theme (must match index.html)  |
| `DARK_THEMES`        | `Set(['dark', 'gta', 'graphite'])` | which keys show the **sun** icon (night variants) |
| `showToggle`         | `THEMES.length > 1`        | the toggle auto-hides with a single theme  |
| `isDark`             | `DARK_THEMES.has(theme)`   | drives the sun/moon icon                   |

**One-line restores / variants:**
- Cycle every theme (6): `INCLUDE_LEGACY = true` in `nav.ts`.
- Ship *one* theme (no toggle): `const THEMES: Theme[] = ['graphite'];` — the
  toggle hides itself automatically.

## Token map — where to edit what

Edit the token; the whole site updates. (Defined in `:root`; a theme block
overrides only what changes.)

| Token                  | Used for                                    |
|------------------------|---------------------------------------------|
| `--brand` / `--brand-2`| primary colour + the gradient stops         |
| `--accent-grad`        | the brand gradient (buttons, logo mark, CTAs)|
| `--bg` / `--bg-alt`    | page background / alternating section band  |
| `--surface`            | cards, inputs, nav toggle                   |
| `--ink` / `--muted`    | primary / secondary text                    |
| `--border`             | hairlines, card + input borders             |
| `--dark`               | footer + CTA-band background (deep)         |
| `--on-accent`          | text **on** the bright gradient (dark on gta)|
| `--on-dark*`           | text / chips / hairlines on the `--dark` footer |
| `--btn-light-bg/fg`    | the always-white "Kontakt aufnehmen" button |
| `--danger`             | form-error red                              |
| `--radius*` / `--gap`  | corner + spacing rhythm                     |
| `--shadow` / `--shadow-lg` | card drop shadows                       |

**Theme-invariant tokens** (defined once in `:root`, inherited by every theme):
`--on-accent*`, `--on-dark*`, `--btn-light-*`, `--danger`, `--font*`, `--gap`,
the corner radii and the primary-button glow. A theme overrides any of these
when its look differs — the `graphite` family, for example, sharpens the radii
(12/8px) and swaps the coloured button glow for neutral depth shadows.

### Flourish tokens — per family

Defined **only** in the family blocks that use them and consumed elsewhere as
`var(--token, fallback)` — the fallback reproduces the original value, so
`light` / `dark` stay pixel-identical:

| Token          | What it does                                  | How to tune                              |
|----------------|-----------------------------------------------|------------------------------------------|
| `--hero-grid`  | faint synthwave "digital horizon" texture (gta only) | `--grid-line` alpha (**`0` = grid off**), `--grid-size` (px cell) |
| `--hero-bg`    | hero background wash (+ the gta grid)         | the `radial-gradient` `color-mix` %s — graphite keeps it to one soft signal wash |
| `--stat-grad`  | stat-counter gradient TEXT (graphite-light deep ramp; all others fall back to `--accent-grad`) | keep ≥ 4.5:1 (AA-large) on the page base |
| `--heading-glow` | soft glow behind big headings (gta dark only; graphite = `none`) | `0 0 22px color-mix(…)` or `none` |
| `--btn-glow`   | primary-button shadow (all themes)            | graphite overrides it with neutral depth — no coloured glow |

> **Primary-button glow:** the legacy `light`/`dark` themes share ONE glow style
> (defined in `:root`, colour tracks `--brand`). The `graphite` family
> deliberately overrides `--btn-glow`/`--btn-glow-hover` with neutral shadows —
> restraint is the point. Edit per family, not globally.

## Add or edit a theme

1. In `src/styles.scss`, copy a `:root[data-theme='…'] { … }` block and rename it,
   e.g. `:root[data-theme='neon-blue'] { … }`.
2. Set the tokens for the new look. At minimum: `--brand`, `--brand-2`,
   `--accent-grad`, `--bg`, `--bg-alt`, `--surface`, `--ink`, `--muted`,
   `--border`, `--dark`, and — when the gradient is bright — `--on-accent`
   (dark text for legibility).
3. Make it reachable:
   - add the key to `VALID` in the `src/index.html` no-flash script (otherwise
     `?theme=` ignores it),
   - add it to `DARK_THEMES` in `src/app/nav/nav.ts` if it is a dark variant,
   - add it to `THEMES` (and/or set `INCLUDE_LEGACY = true`) to include it in the
     toggle cycle.
4. `pnpm build` and confirm the new `data-theme` selector appears in the emitted
   `dist/**/styles-*.css`.

## Quick reference

- **Default theme:** `gta` (`DEFAULT_THEME` in `nav.ts`).
- **Toggle shows:** `gta` ↔ `gta-light` (`THEMES` in `nav.ts`).
- **Reach any theme:** `…/?theme=light|dark|gta|gta-light`.
- **Restore legacy toggle:** `INCLUDE_LEGACY = true` in `src/app/nav/nav.ts`.
- **Kill the hero grid:** set `--grid-line` alpha to `0` (or delete the
  `var(--hero-grid)` layer from `--hero-bg`) in the relevant theme block.
- **Change the button glow everywhere:** edit `--btn-glow` / `--btn-glow-hover`
  once in `:root`.

## Files

| File                          | Role                                                        |
|-------------------------------|-------------------------------------------------------------|
| `src/styles.scss`             | All tokens + the four `:root[data-theme]` blocks            |
| `src/index.html`              | No-flash theme bootstrap + `?theme=` + `theme-color` meta   |
| `src/app/nav/nav.ts`          | Toggle config (`THEMES`, `DEFAULT_THEME`, `DARK_THEMES`, …) |
| `src/app/scroll-manager/…ts`  | Scroll-to-top on page nav + footer `#id` section jumps       |
