// Sourced from public/resume.pdf and each product's launch date. Only list dates that are on
// record; keep this in sync with the resume.

export type JourneyEntry = {
  year: string
  when?: string
  title: string
  place: string
  body: string
  upcoming?: boolean
  link?: { label: string; href: string }
}

export const journey: JourneyEntry[] = [
  {
    year: '2026',
    when: 'Dec',
    title: 'Selected for Google for Startups START',
    place: 'Postmochi',
    body: 'Postmochi was selected for START, the Google for Startups program for early stage founders.',
  },
  {
    year: '2026',
    when: 'Dec',
    title: 'Postmochi opens its private beta',
    place: 'app.postmochi.com',
    body: 'The app, API and website shipped for a private beta with a waitlist. Developer reviews passed with Meta, TikTok, YouTube and Pinterest.',
    link: { label: 'Join the waitlist', href: 'https://app.postmochi.com/waitlist' },
  },
  {
    year: '2026',
    when: 'Oct',
    title: 'Joined NVIDIA Inception',
    place: 'Postmochi',
    body: "Postmochi became a member of the NVIDIA Inception program, NVIDIA's program for AI startups.",
  },
  {
    year: '2026',
    when: 'Oct',
    title: 'Founded Postmochi',
    place: 'Founder and CTO',
    body: 'Started the company and lead all engineering: a TypeScript monorepo of 170K+ lines on Cloudflare Workers, D1, R2 and Queues, with AI features on Gemini.',
  },
  {
    year: '2026',
    when: 'Oct',
    title: 'Findr on Google Play',
    place: 'Android',
    body: 'Kotlin and Jetpack Compose app with a Supabase backend, Play Billing subscriptions and a Next.js admin panel.',
    link: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.divyanshupatel.findr',
    },
  },
  {
    year: '2026',
    when: 'Sep',
    title: 'DotX Widgets Pro on Google Play',
    place: 'Android',
    body: 'A paid home screen widget app, built and shipped solo.',
    link: {
      label: 'Google Play',
      href: 'https://play.google.com/store/apps/details?id=com.divyanshupatel.dotxwidgets',
    },
  },
  {
    year: '2026',
    when: 'May to Jun',
    title: 'Summer Research Trainee',
    place: 'URSC, ISRO Bengaluru',
    body: 'Built SatRoute: a GraphSAGE model trained on an optimal contact graph router for LEO satellites, reaching 99% route success. Reviewed with URSC scientists.',
    link: { label: 'SatRoute', href: 'https://github.com/divyanshupatel17/satroute' },
  },
  {
    year: '2026',
    title: 'Top 7 nationally, Synthesis 2026',
    place: 'N. L. Dalmia Institute',
    body: "Forecast India's home and household consumption economy to 2030; selected for the final presentation.",
    link: {
      label: 'Paper',
      href: 'https://github.com/divyanshupatel17/India-Consumption-Economy-2030-Research-Synthesis',
    },
  },
  {
    year: '2026',
    title: 'UIDAI Data Hackathon',
    place: 'Aadhaar Exclusion Mapping',
    body: 'Mapped digital identity exclusion zones and proposed a data driven mobile enrollment plan.',
    link: { label: 'Report', href: 'https://github.com/divyanshupatel17/aadhaar-exclusion-mapping' },
  },
  {
    year: '2024',
    when: 'Jan',
    title: 'Started shipping my own products',
    place: 'Independent developer',
    body: 'ToolHub, TestLoop and Android apps, each designed, built and launched end to end. 20+ hackathons along the way.',
  },
  {
    year: '2023',
    when: 'Aug',
    title: 'B.Tech, Computer Science (AI and ML)',
    place: 'VIT Chennai',
    body: 'CGPA 8.73 out of 10.',
  },
]
