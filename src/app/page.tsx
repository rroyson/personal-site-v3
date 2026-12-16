import Image from 'next/image'
import { Project, ProjectText } from '@/components/Project'
import { Stack } from '@/components/Stack'
import { ContactForm } from '@/components/ContactForm'
import { GitHubIcon, LinkedInIcon } from '@/components/icons'
import { projects } from '@/data/projects'
import { skillGroups } from '@/data/skills'

const NAV = [
  { href: '#skills', label: 'Skills' },
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
]

const SOCIALS = [
  { href: 'https://github.com/rroyson', label: 'GitHub', Icon: GitHubIcon },
  { href: 'https://www.linkedin.com/in/rroyson/', label: 'LinkedIn', Icon: LinkedInIcon },
]

/** Shared page column: 20px gutters on phones, 48px on wide screens. */
const WRAP = 'mx-auto w-full max-w-[1680px] px-5 lg:px-12'

export default function Home() {
  const [first, ...rest] = projects

  return (
    <>
      <header className='fixed inset-x-0 top-0 z-30 masthead pt-[env(safe-area-inset-top)]'>
        <nav aria-label='Primary' className={`${WRAP} flex items-center justify-between gap-6 pt-3 pb-6 lg:pt-5 lg:pb-8`}>
          <a href='#top' className='wide flex min-h-11 items-center text-[17px] font-semibold text-ink'>
            Rob Royson
          </a>
          <div className='flex items-center gap-8 text-[15px] font-medium'>
            <ul className='hidden gap-8 md:flex'>
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className='link py-2.5 text-soft hover:text-ink'>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href='#contact' className='btn btn-primary min-h-11! px-5! text-[15px]'>
              Contact
            </a>
          </div>
        </nav>
      </header>

      <main id='main'>
        {/* One pinned scene: the stack, each of its layers, then the product they add up to. */}
        <section className='relative'>
          <Stack image={first.image} />
          <div className={`${WRAP} relative`}>
            <div id='top' data-stop='hero' className='stop stop-hero'>
              <div className='lg:w-[44%]'>
                <h1 className='display'>I build every layer, from screen to deploy.</h1>
                <p className='mt-5 max-w-[44ch] text-soft lg:mt-7 lg:text-[19px]'>
                  I&rsquo;m a software developer in Charleston, SC. Ten years across startups and enterprise,
                  working on backend services, CI/CD, web and mobile apps, and agentic AI systems.
                </p>
                <div className='mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 lg:mt-9'>
                  <a href='#work' className='btn btn-primary'>
                    View work
                  </a>
                  <p className='font-medium text-ink'>Open to full-time roles</p>
                </div>
              </div>
            </div>

            <div id='skills'>
              <h2 className='sr-only'>What I work on</h2>
              {skillGroups.map((group) => (
                <div key={group.id} data-stop={group.id} className='stop'>
                  <div className='lg:w-[36%]'>
                    <h3 className='display'>{group.title}</h3>
                    <p className='mt-5 max-w-[34ch] text-[19px] leading-normal text-ink lg:text-[22px]'>{group.blurb}</p>
                    <p className='mt-5 max-w-[44ch] text-soft'>
                      {[...(group.core ?? []), ...group.items].join(', ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div id='work' data-stop='work' className='stop stop-work'>
              <div className='split w-full'>
                <div>
                  <h2 className='mb-8 text-[19px] text-soft lg:mb-12'>Selected projects</h2>
                  <ProjectText project={first} />
                </div>
                {/* The stack lands here, flat, as this project's screenshot. */}
                <div data-slot className='hidden aspect-[16/10] lg:block' />
              </div>
            </div>
          </div>
        </section>

        <div className={WRAP}>
          {rest.map((project) => (
            <Project key={project.title} project={project} />
          ))}
          <p className='pb-12'>
            <a href='https://github.com/rroyson' target='_blank' rel='noopener noreferrer' className='text-link'>
              All repos on GitHub
            </a>
          </p>
        </div>

        <section id='about' className={`${WRAP} py-20 lg:py-36`}>
          <h2 className='sr-only'>About me</h2>
          <div className='grid gap-8 lg:grid-cols-[230px_1fr] lg:gap-20'>
            <Image src='/profile.jpeg' alt='Rob Royson' width={460} height={460} sizes='230px' className='h-auto w-36 lg:w-full' />
            <div className='max-w-[900px]'>
              <p className='title leading-[1.22]! font-medium!'>
                I&rsquo;m a software developer in Charleston, SC, with ten years at startups and large companies,
                working across backend services, delivery pipelines, web and mobile apps, and AI systems.
              </p>
              <p className='mt-7 max-w-[58ch] text-soft lg:text-[19px]'>
                Lately that means agentic pipelines, agent harnesses and MCP servers on hosted and local models.
                I&rsquo;m looking for a full-time engineering role, and open to the right contract project.
              </p>
            </div>
          </div>
        </section>

        <section id='contact' className={`${WRAP} scroll-mt-28 pb-20 lg:pb-32`}>
          <div className='grid items-start gap-x-16 gap-y-8 lg:grid-cols-2'>
            <div>
              <h2 className='display'>Get in touch</h2>
              <p className='mt-5 text-soft lg:text-[19px]'>A role, a project, or a question.</p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer
        className={`${WRAP} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-4 pb-[calc(28px+env(safe-area-inset-bottom))] text-sm text-mute`}
      >
        <span>&copy; {new Date().getFullYear()} Rob Royson</span>
        <ul aria-label='Social' className='-mr-2.5 flex gap-1'>
          {SOCIALS.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target='_blank'
                rel='noopener noreferrer'
                className='link inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2.5 font-medium text-soft hover:text-ink'
              >
                <Icon />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </>
  )
}
