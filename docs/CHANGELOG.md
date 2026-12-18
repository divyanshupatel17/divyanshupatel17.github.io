# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/), [SemVer](https://semver.org/).

## [Unreleased]

### Added (2026-12-16)
- Drops at `/x`: gated free files or links (paste + follow, follow, paste, reply, quote, open),
  private R2 files with signed downloads, D1 stats, `/admin` behind Cloudflare Access and an MCP
  server at `/mcp` for Claude and Grok Bot (bot token: full autopilot except permanent delete,
  max 5 publishes per 24 hours). Source tracking: `?s=`/UTM, referrer, in-app browser, visit id.

### Changed (2026-12-16)
- Hosting moves to Cloudflare: `wrangler.jsonc` and `worker.ts` serve `dist/` from the Worker
  `divyanshupatel-website` (www redirects to the apex). `npm run deploy` builds and deploys.

### Removed (2026-12-16)
- GitHub Pages hosting: `public/CNAME` and `.github/workflows/deploy.yml`.

### Changed (2026-12-13)
- Postmochi shown as a private beta: status reads "Private beta", the app link is now Join the
  waitlist (app.postmochi.com/waitlist), and it no longer counts toward the live products (4).
- Journey: removed the upcoming 2027 graduation, added Google for Startups START, and the
  Postmochi launch entry now reads as the private beta opening. Postmochi's highlight mentions START.
- Postmochi app icon on the laptop replaced with the new gradient brand icon.
- X link is now x.com/divyanshu_me.
- `src/components/` split into `sections/`, `layout/`, `preview/` and `ui/`. Removed leftovers
  from the old design: the moon model, example video, old mockups, an unused avatar crop and a
  duplicate resume PDF.

### Changed (redesign, 2026-12)
- Whole site redesigned as a light editorial page: Schibsted Grotesk and JetBrains Mono, paper
  and ink with one red accent. Removed the ASCII portrait, click sparks, glass nav, border glow
  cards, swaying collage and bucket list, interactive globe, target cursor, count up stats,
  magnetic buttons and the giant gradient sign off. Dropped `asciify-engine`, `cobe`, `gsap`
  and `three`.
- Every project now has its own looping preview in one shared frame: live site captures that
  scroll like a screen recording for products, and small animated diagrams for research. The
  shared placeholder video is gone.
- Projects regrouped into Products and Research. Added Postmochi (founder and CTO, a member of
  the NVIDIA Inception program); removed VIT Verse. Stacks and descriptions corrected to the
  December 2026 resume (Findr and TestLoop on Kotlin and Supabase, DotX is a paid widget app).
- Journey rewritten newest first with Postmochi's founding and launch, NVIDIA Inception, both
  Google Play launches and ISRO; the Ship Log card is gone. Users stat is now 15K+.
- Footer is now minimal: the name as a lowercase two colour wordmark, copyright, back to top.
- Resume PDF replaced with the December 2026 version.
- All previews loop in sync on one shared 12 s clock. Findr now shows findr.date. Postmochi
  sits in a MacBook style 3D laptop (CSS only) that opens and turns to face front on scroll and
  can be dragged to spin, with the Postmochi logo on its back, with the NVIDIA Inception badge, its eight networks and Dodo
  Payments. Red click sparks are back. Skip to work link for keyboard users.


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
