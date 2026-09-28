// Sourced from public/resume.pdf. Only list dates the resume states; keep this in sync with it.

export type JourneyKind = 'Education' | 'Research' | 'Product' | 'Competition'

export type JourneyEntry = {
  year: string
  when?: string
  title: string
  place: string
  body: string
  kind: JourneyKind
  upcoming?: boolean
  link?: { label: string; href: string }
}

export const journey: JourneyEntry[] = [
  {
    year: '2023',
    when: 'Aug',
    title: 'Started B.Tech in CSE (AI & ML)',
    place: 'VIT Chennai',
    body: 'Computer Science and Engineering with a specialisation in AI and ML. Current CGPA 8.73 / 10.',
    kind: 'Education',
  },
  {
    year: '2024',
    when: 'Jan',
    title: 'Began shipping independent products',
    place: 'Findr, ToolHub, TestLoop, DotX Widgets Pro',
    body: 'Designed, built and launched products end to end across Android, web and developer tooling. Scaled VIT Verse to 7,000+ active users.',
    kind: 'Product',
  },
  {
    year: '2026',
    title: 'UIDAI Data Hackathon 2026',
    place: 'Aadhaar Exclusion Mapping',
    body: 'Geospatial analysis of Aadhaar exclusion zones and a data driven mobile enrollment strategy, submitted as an official entry.',
    kind: 'Competition',
    link: {
      label: 'Read the report',
      href: 'https://github.com/divyanshupatel17/aadhaar-exclusion-mapping',
    },
  },
  {
    year: '2026',
    title: 'Top 7 nationally at Synthesis 2026',
    place: 'N. L. Dalmia Institute',
    body: "Research forecasting India's home and household consumption economy to 2030, selected for the final presentation.",
    kind: 'Competition',
    link: {
      label: 'Read the paper',
      href: 'https://github.com/divyanshupatel17/India-Consumption-Economy-2030-Research-Synthesis',
    },
  },
  {
    year: '2026',
    when: 'May to Jun',
    title: 'Summer Research Trainee',
    place: 'URSC, ISRO Bengaluru · MPOG',
    body: 'Built SatRoute, a GraphSAGE model approximating oracle contact graph routing for LEO satellites, benchmarked alongside URSC scientists.',
    kind: 'Research',
    link: { label: 'View SatRoute', href: 'https://github.com/divyanshupatel17/satroute' },
  },
  {
    year: '2027',
    when: 'May',
    title: 'Graduating',
    place: 'VIT Chennai',
    body: 'Wrapping up the B.Tech. Open to opportunities in AI, ML and product engineering.',
    kind: 'Education',
    upcoming: true,
  },
]
