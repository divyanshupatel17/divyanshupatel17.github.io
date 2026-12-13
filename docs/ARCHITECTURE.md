# Architecture

Static portfolio site — React + Vite build, deployed as static output to GitHub Pages.

## Structure

- `src/App.tsx` — nav, then five sections in order, then the footer, inside a `MotionConfig`
  that honours `prefers-reduced-motion`.
- `src/components/layout/site-nav.tsx` — fixed, solid paper bar: lowercase two colour wordmark,
  section links with an active state, a Resume button, and a plain mobile menu.
- `src/components/sections/section-hero.tsx` — name, role line, CTA and resume buttons, social links, the
  real portrait (`public/portrait.webp`, a 4:5 crop of `design/assets/user-image-1.png`) and a
  row of four facts.
- `src/components/sections/section-work.tsx` — two groups, Products and Research. The first project of
  each group is shown large beside its details; the rest sit in a grid. Every card is built from
  `project.json` (description, role, year, stack, links).
- `src/components/preview/project-preview.tsx` — the one preview frame every project uses: a dark
  screen with an address bar and a 16:10 viewport, or the 3D laptop from `laptop-3d.tsx` when
  the preview has `device: "laptop"` (Postmochi). Every animation inside is
  pinned to the page clock with the Web Animations API (`startTime = 0`), so all previews loop
  in phase on one 12 s cycle (diagrams use 6 s or shorter divisors); they pause off screen and
  snap back into phase when they return.
  - `kind: "site"` scrolls a full page capture (`public/previews/*.webp`) through the frame
    with the `page-scroll` keyframes in `styles.css`. The frame is a size container, so the
    travel is `-100% + 100cqh`; every page takes the same 12 s.
  - `kind: "viz"` renders a small looping SVG diagram from `project-viz.tsx` (satellite
    routing, frame repair, cell classifier, exclusion map, forecast, register sync, scheme
    search), all drawn in the same palette.
- `src/components/sections/section-journey.tsx` — the dated timeline from `src/data/journey.ts`,
  newest first, grouped by year, with a sticky heading on desktop.
- `src/components/sections/section-about.tsx` — short bio, the skills list (mirrors the resume's
  Technical Skills) and education.
- `src/components/sections/section-contact.tsx` — email with copy button, resume buttons, socials.
- `src/components/layout/site-footer.tsx` — minimal footer: the full name as a large lowercase
  wordmark in ink and red (`wordmark.tsx`), then copyright and back to top.
- `src/components/preview/laptop-3d.tsx` — a MacBook style laptop made of CSS 3D planes (no WebGL):
  a silver deck with a black keyboard, speaker grilles and a trackpad, a front edge with the
  thumb cut out, and a lid hinged at the bottom with a thin bezel and a camera notch. Lid and
  body share one footprint. The rims of both (`EdgeBand`) are short strips laid round the
  rounded outline and folded out of the plane, shaded by the way each faces, so corners curve
  instead of meeting as a box. The lid has real thickness so it holds up side on, and its back
  carries Postmochi's official app icon and wordmark (`public/brand/`; the icon is Postmochi's
  `website/public/favicon.svg`, the wordmark from its `design/brand/`). Visitors can drag it to spin it left or right (a flick keeps it turning, at
  most half a turn), use the arrow keys when it has focus, and double click or press Home to
  snap back to the nearest front facing turn. The camera tilt never changes. Its card sits
  above the cards after it (`z-10`) so it swings over them, not under. Sizes are in `cqw`
  so it scales with its column. `useScroll` and a spring drive it: as the card scrolls in, the
  lid opens from nearly shut and the body turns from 45 degrees to facing front. Reduced motion
  shows the final, front facing pose.
- `src/components/ui/click-spark.tsx` — red sparks on every click or tap (React Bits
  ClickSpark, trimmed): one fixed canvas, drawn only while sparks are alive, off for reduced
  motion.
- Postmochi's card shows the NVIDIA Inception badge (`public/brand/`, from Postmochi's
  `design/brand/`). Its brand rule: write "a member of the NVIDIA Inception program" and show
  NVIDIA's trademark line wherever the logo appears, which is in the footer.
- `src/components/ui/resume-buttons.tsx` — View (new tab) + Download pair for `/resume.pdf`.
- `src/components/ui/icons.tsx` — `useSocials()`, social links from `useProfile()`.
- `src/components/ui/motion-primitives.tsx` — `Reveal`, a short fade in on scroll.
- `src/data/project.json` — every project shown, in two arrays (`products`, `research`), with
  its preview. `src/data/projects.ts` types it. Started as a copy of
  `divyanshupatel17/divyanshu-profile`'s `project.json` but now carries site only fields
  (`preview`, `role`, `highlight`).
- `src/data/journey.ts` — Journey entries, sourced from `public/resume.pdf` and launch dates.
- `src/hooks/use-profile.ts` — fetches `profile.json` from `divyanshupatel17/divyanshu-profile`
  at runtime, falling back to the bundled `src/data/profile.json`.
- `public/` — copied verbatim into `dist/`: `CNAME`, `portrait.webp`, `portrait.jpg` (Open
  Graph image), `previews/`, `resume.pdf`, icons. `resume.pdf` is the only copy of
  the resume; replace it in place.

## Page structure

One page: hero (`#home`), work (`#work`), journey (`#journey`), about (`#about`), contact
(`#contact`), then the footer.

## Design system

Light editorial look: `paper` background, `ink` text with two lighter greys (`ink-2`, `ink-3`),
hairlines in `line`, and `red` as the only accent, used for meaning (availability, the second
half of the wordmark, highlights in previews). Preview screens use `screen` (near black).
Fonts: **Schibsted Grotesk** for all text, **JetBrains Mono** for dates, stacks and URLs, both
from Google Fonts in `index.html`. No gradients, glass, glows or hover lifts; transitions
change only colour, 150 ms.

## Updating project previews

Product previews are full page captures of the live sites, cropped to their content and saved
as 960 px wide WebP (1200 px for the featured one). Findr's site reveals sections on scroll, so
capture it in a real browser after scrolling to the bottom, and cut out the blank band its
pinned story section leaves in a static capture. Recapture with headless Chrome (`--headless=new --window-size=1440,3600
--screenshot`) and keep the same width so every card scrolls at the same speed.

## Performance rules

- Nothing animates off screen: each preview pauses its animations while hidden.
- Preview images are lazy loaded; nothing on the page uses video, canvas or WebGL.
- Scroll handlers are batched to one `requestAnimationFrame`.

## Data flow

No backend. The only runtime fetch is `useProfile()` for social links and email. Project and
journey data are bundled.

## Hosting

GitHub Pages serves the built `dist/` output. `CNAME` (in `public/`) points the custom
domain `divyanshupatel.com` at the Pages deployment.

## Branches

- `main` — the current design (Lovable-reference rebuild).
- `legacy-design` — the previous in-progress redesign pass, kept intact for reference.
- `yellow` — an earlier design pass (Clarvos derived, five sections, yellow and black), kept
  intact for reference.
