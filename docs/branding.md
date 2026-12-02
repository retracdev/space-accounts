# Branding

The design follows the retrac.space homepage: a white page under the same randomly tinted shader, washed out and faded to white, with a translucent header pill, a large Space Grotesk title, and cards with a thick dark border and rounded corners.

The header shows `public/brand/logo-light.png`, a cropped copy of the supplied logo recolored for light backgrounds (`retrac` in #141218, `.space` in #5f5a6b). The supplied `retrac.space logo.png` is kept byte-for-byte in `public/brand/logo.png`. Original workspace account artwork remains in `assets/`.

## Accounts icon

The favicon and the header's "Your account" mark share one icon: a frosted-glass person on a rounded yellow tile, in the iOS 26 "liquid glass" style. The tile gradient (#FFF3CC → #FAE7A5 → #EFC45E) follows the yellow of the retrac.space favicon.

- `public/favicon.svg` and `public/brand/account.svg` are the source (64×64 viewBox, identical files).
- `public/favicon.png` (256px) and `public/favicon.ico` (16, 32, 48px) are rendered from that SVG at each size, for browsers that don't use SVG favicons. Re-render them whenever the SVG changes.

## Colors and type

Colors follow the retrac.space homepage CSS:

- Background #ffffff, text #141218, muted text #5f5a6b, lines rgba(20, 18, 24, 0.12).
- Panels and dialogs have a 3px #141218 border and a 16px radius. Primary buttons are #141218 with white text.
- The Sign In and Create Account tiles use the project-grid style, with a blue (#4b93ea) and a purple (#8b6fe0) accent border.
- Eyebrow labels use #6b4fd8. Errors use #c22f45 and success uses #1f8a4c.

Inter (400, 500, 600) is used for all copy. Space Grotesk (700) is used for the title and avatar initial. Both load from Google Fonts, with system sans-serif as the fallback.
