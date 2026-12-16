import type { LayerId } from './skills'

export interface Project {
  title: string
  description: string
  /** What it is built with, filed under the stack layer each piece belongs to. */
  layers: Partial<Record<LayerId, string[]>>
  status: 'Live' | 'Local'
  /** Short platform or area label, e.g. "Web and iOS". */
  kind: string
  /** Public source, when there is one. Closed-source products omit it. */
  githubUrl?: string
  demoUrl?: string
  appStoreUrl?: string
  /** A real capture of the project, 1280x800, in public/projects. */
  image: string
}

/** The first project is the one the stack scene assembles into. */
export const projects: Project[] = [
  {
    title: 'Naba',
    description:
      'Gig and band management for working musicians. Google Calendar sync, crew availability, setlists, run of show, and a venue CRM, on the web and on iOS.',
    layers: { web: ['Next.js', 'TypeScript', 'SwiftUI'], backend: ['Express', 'PostgreSQL'] },
    status: 'Live',
    kind: 'Web and iOS',
    demoUrl: 'https://nabaflow.io',
    appStoreUrl: 'https://apps.apple.com/us/app/nabaflow/id6761624940',
    image: '/projects/naba.jpg',
  },
  {
    title: 'AI Spotify Playlist Generator',
    description:
      'Builds a personalized Spotify playlist from a few words about your taste. OpenAI reads the prompt, the Spotify API assembles the tracks.',
    layers: { web: ['Next.js', 'TypeScript'], ai: ['OpenAI'], backend: ['Node.js', 'Spotify API'] },
    status: 'Live',
    kind: 'AI',
    githubUrl: 'https://github.com/rroyson/spotify-playlist-generator',
    demoUrl:
      'https://spotify-playlist-generator-rob-roysons-projects.vercel.app',
    image: '/projects/spotify-playlist-generator.jpg',
  },
  {
    title: 'The Charleston Wedding Band',
    description:
      'Marketing site for a working wedding band. Booking inquiries arrive by email through Resend, and the whole thing stays fast on a phone.',
    layers: { web: ['Next.js', 'TypeScript'], backend: ['Resend'] },
    status: 'Live',
    kind: 'Web',
    githubUrl: 'https://github.com/rroyson/DTSMB-WEBSITE-V2',
    demoUrl: 'https://thecharlestonweddingband.com',
    image: '/projects/charleston-wedding-band.jpg',
  },
]
