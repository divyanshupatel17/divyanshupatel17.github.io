import raw from './project.json'

export type ProjectLinks = {
  website?: string
  app?: string
  waitlist?: string
  github?: string
  playStore?: string
  paper?: string
}

export type ProjectPreview =
  | { kind: 'site'; src: string; label: string; device?: 'laptop' }
  | { kind: 'viz'; viz: VizName; label: string }

export type VizName = 'satroute' | 'twin' | 'cells' | 'map' | 'forecast' | 'sync' | 'search'

export type Project = {
  id: string
  name: string
  year?: string
  role: string
  status: 'Live' | 'Beta' | 'Research' | 'Prototype'
  shortDesc: string
  highlight?: string
  badge?: { src: string; alt: string }
  networks?: string[]
  techStack: string[]
  links: ProjectLinks
  preview: ProjectPreview
}

const data = raw.portfolio.projects as unknown as { products: Project[]; research: Project[] }

export const products = data.products
export const research = data.research
export const allProjects = [...products, ...research]
