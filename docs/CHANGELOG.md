# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/), [SemVer](https://semver.org/).

## [Unreleased]

### Changed
- Sections are now content sized (`section-pad`) instead of each filling the viewport.
- Hero, About and Projects copy and stats rewritten from the current resume (VIT CGPA, URSC ISRO
  traineeship, 7,000+ VIT Verse users, 20+ hackathons); project descriptions and tech stacks in
  `project.json` corrected to match it.
- Projects section shows all four categories in one scroll with a pinned, scroll synced index
  and progress line (a sticky chip bar on mobile). Cards keep the original 16:9 video design;
  details reveal on hover, or on tap on touch screens.
- Mobile menu uses a solid panel (the glass one was unreadable over images) and closes on
  Escape or an outside tap. Email links use the professional address.
- Hero portrait no longer leaves an empty band on phones and tablets.

### Added
- Hero portrait rendered with `asciify-engine` using the asciify.org editor settings (red
  accent dots, caustics motion, pointer trail), replacing the hand written halftone canvas.
- Journey section (replaces the placeholder Milestones): a dated timeline from the resume and a
  Ship Log showing where each product stands (Google Play, live, in progress, retired).
- View and download resume buttons in the hero, nav and contact section; resume updated.
- About collage rebuilt as a compact pin board: every photo and note hangs from a push pin,
  sways in an idle breeze and swings away from the cursor on hover (or tap).
- A handwritten bucket list page pinned into that board; visitors tick, untick and add to it
  right on the page (saved in their own browser).

### Fixed
- Scroll jank: the click spark canvas covered the whole page and was cleared every frame; the
  hero portrait resampled its image on every scroll event; the portrait and globe kept rendering
  off screen; the globe read layout every frame; the nav's SVG glass repainted on every scroll
  frame on phones.

### Removed
- The Milestones section and its placeholder entries (Google certification, open source,
  hackathon winner, TaskMate).

### Added (earlier in this cycle)
- Site rebuilt on a neo-brutalist editorial design, ported from a Lovable-generated
  reference (`../ref3`) and `design/mockups/complete-all-sections.png`: ink/paper/red
  palette, Anton/Barlow/JetBrains Mono/Caveat type system, five sections (hero, about,
  projects, milestones, contact) plus nav and footer.
- Tailwind CSS v4 (`@tailwindcss/vite`), `motion` (Framer Motion) for scroll reveals,
  magnetic buttons, spotlight and tilt cards, and `lucide-react` for icons.
- An interactive 3D moon in the contact section (`src/components/interactive-moon.tsx`,
  raw Three.js): only the sphere's cresting top edge is shown, full width, drag to spin
  in both axes, with slow auto-rotation on idle.

### Removed
- The previous in-progress redesign attempt (now on the `legacy-design` branch).

## [0.2.0] (superseded by Unreleased above, kept for history)

### Added
- Repo scaffolding from TEMPLATE (AGENTS.md, docs, license).
- New design rebuilt from the `../ref2` reference: warm dotted paper, a hand
  placed hero canvas, a floating pill nav, and a day/night theme driven by one
  class over the token set.
- Real content throughout, from `src/data/profile.ts`: ISRO graph neural network
  research, VIT Verse, the digital twin and leukemia projects, education and
  skills. Portrait and resume added to `public/`.
- Animation written from scratch, no library: a procedural WebGL dappled light
  canopy with a night time moon, canvas falling leaves, a canvas meadow with a
  rover, a trailing custom cursor, burstable hero tiles, and scroll reveals.

### Removed
- The previous design pass (now on the `yellow` branch): the five section
  Clarvos derived layout and everything under `src/`.

## [0.1.0] - 2026-09-07

### Added
- Initial placeholder site and custom domain (`CNAME`).
