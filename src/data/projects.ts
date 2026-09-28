import raw from './project.json'

export type ProjectLinks = {
  website?: string | null
  github?: string | null
  playStore?: string | null
  paper?: string | null
  presentation?: string | null
}

export type Project = {
  id: string
  name: string
  title: string
  category: string
  status: string
  shortDesc: string
  longDesc: string
  techStack: string[]
  links: ProjectLinks
  competition?: string | null
  featured: boolean
  tags: string[]
}

export type ProjectCategory = {
  key: string
  label: string
  projects: Project[]
}

export type ProjectStatus = {
  label: string
  tone: 'live' | 'progress' | 'retired' | 'research'
}

const CATEGORY_LABELS: Record<string, string> = {
  products: 'Products',
  research_engineering: 'Research & Engineering',
  research_concepts: 'Research & Concepts',
  previously_shipped: 'Previously Shipped',
}

export function projectStatus(p: Project): ProjectStatus {
  if (p.status === 'Discontinued') return { label: 'Retired', tone: 'retired' }
  if (p.status === 'Coming Soon') return { label: 'In progress', tone: 'progress' }
  if (p.links.playStore) return { label: 'On Google Play', tone: 'live' }
  if (p.links.website) return { label: 'Live on web', tone: 'live' }
  if (p.links.paper) return { label: 'Research paper', tone: 'research' }
  return { label: 'Open source', tone: 'research' }
}

const projectsByCategory = raw.portfolio.projects as Record<string, Project[]>

export const projectCategories: ProjectCategory[] = Object.entries(CATEGORY_LABELS)
  .filter(([key]) => (projectsByCategory[key]?.length ?? 0) > 0)
  .map(([key, label]) => ({ key, label, projects: projectsByCategory[key] }))

export const allProjects = projectCategories.flatMap((c) => c.projects)
