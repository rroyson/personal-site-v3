import Image from 'next/image'
import type { Project as ProjectData } from '@/data/projects'
import { skillGroups, type LayerId } from '@/data/skills'

/** The stack in miniature, with one layer lit. */
function LayerMark({ id }: { id: LayerId }) {
  return (
    <svg aria-hidden='true' viewBox='0 0 28 27' className='h-[27px] w-7 shrink-0 text-mute'>
      {skillGroups
        .map((g, i) => (
          <path
            key={g.id}
            d={`M14 ${1 + i * 5}L27 ${6 + i * 5}L14 ${11 + i * 5}L1 ${6 + i * 5}Z`}
            fill={g.id === id ? `var(--layer-${id})` : 'var(--ground)'}
            stroke={g.id === id ? `var(--layer-${id})` : 'currentColor'}
            strokeLinejoin='round'
          />
        ))
        .reverse()}
    </svg>
  )
}

/** Title, description, what it uses on each layer, and links. */
export function ProjectText({ project }: { project: ProjectData }) {
  const links = [
    project.demoUrl && { href: project.demoUrl, label: 'Visit site' },
    project.appStoreUrl && { href: project.appStoreUrl, label: 'App Store' },
    project.githubUrl && { href: project.githubUrl, label: 'Source' },
  ].filter((l): l is { href: string; label: string } => Boolean(l))

  return (
    <>
      <h3 className='title text-balance'>{project.title}</h3>
      <p className='mt-2 text-mute'>
        {project.kind}, {project.status === 'Live' ? 'live now' : 'runs locally'}
      </p>
      <p className='mt-5 max-w-[46ch] text-soft'>{project.description}</p>
      <dl className='mt-6 space-y-2.5 text-[15px]'>
        {skillGroups.map(({ id, title }) => {
          const used = project.layers[id]
          return (
            used && (
              <div key={id} className='flex items-center gap-3.5'>
                <dt>
                  <LayerMark id={id} />
                  <span className='sr-only'>{title}</span>
                </dt>
                <dd className='text-ink'>{used.join(', ')}</dd>
              </div>
            )
          )
        })}
      </dl>
      <p className='mt-6 flex flex-wrap gap-x-7'>
        {links.map((l) => (
          <a key={l.href} href={l.href} target='_blank' rel='noopener noreferrer' className='text-link'>
            {l.label}
            <span className='sr-only'> for {project.title}</span>
          </a>
        ))}
      </p>
    </>
  )
}

export function Project({ project }: { project: ProjectData }) {
  return (
    <article className='split py-12 lg:py-20'>
      <Image
        src={project.image}
        alt={`Screenshot of ${project.title}`}
        width={1280}
        height={800}
        sizes='(min-width: 64rem) 56vw, 100vw'
        className='block h-auto w-full lg:order-2'
      />
      <div>
        <ProjectText project={project} />
      </div>
    </article>
  )
}
