import { Link, Route, Routes, useLocation } from 'react-router-dom'

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Projects', path: '/projects' },
  { name: 'Experience', path: '/experience' },
  { name: 'Publications', path: '/publications' },
  { name: 'Blog', path: '/blog' },
  { name: 'Contact', path: '/contact' },
]

const featuredProjects = [
  {
    title: 'CampusOps Analytics',
    summary:
      'Built a real-time dashboard for tracking student engagement and resource usage across campus events.',
    tags: ['React', 'Node.js', 'Charts'],
  },
  {
    title: 'AI Study Companion',
    summary:
      'Designed a personalized assistant that turns lecture notes into flashcards and weekly study plans.',
    tags: ['TypeScript', 'Python', 'LLM'],
  },
  {
    title: 'Open Source Bug Hunt',
    summary:
      'Contributed fixes and documentation updates to improve onboarding for first-time contributors.',
    tags: ['Git', 'Testing', 'Documentation'],
  },
]

const experiences = [
  {
    role: 'Software Engineering Intern',
    company: 'TechNova Labs',
    period: 'May 2025 – Aug 2025',
    details:
      'Built internal tools, improved API response times, and worked closely with product and design teams.',
  },
  {
    role: 'Data Analyst Intern',
    company: 'Pulse Analytics',
    period: 'Jan 2025 – Apr 2025',
    details:
      'Automated reporting workflows and created dashboards that reduced manual analysis time by 40%.',
  },
]

const publications = [
  {
    title: 'Designing Human-Centered AI for Student Support',
    venue: 'ACM SIGCHI Student Research Symposium',
    year: '2025',
  },
  {
    title: 'From Data to Insight: A Practical Guide to Dashboards',
    venue: 'IEEE Student Journal',
    year: '2024',
  },
]

const blogs = [
  {
    title: 'How I Structure My Side Projects for Fast Iteration',
    date: 'June 2026',
    excerpt: 'A quick breakdown of planning, documentation, and shipping MVPs without losing momentum.',
  },
  {
    title: 'What I Learned During My First Internship',
    date: 'May 2026',
    excerpt: 'Lessons on ownership, feedback loops, and how to ask the right questions early.',
  },
]

function App() {
  return (
    <div className="min-h-screen bg-[#efe1b5] text-[#1f1a14]">
      <div className="mx-auto max-w-7xl border border-[#1f1a14] bg-[#f7edbf] shadow-[8px_8px_0_0_#1f1a14]">
        <AppShell />
      </div>
    </div>
  )
}

function AppShell() {
  const location = useLocation()

  return (
    <>
      <header className="border-b border-[#1f1a14] bg-[#f4d06f]">
        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center border border-[#1f1a14] bg-[#f8f1d0] text-sm font-bold uppercase">
              AS
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em]">Portfolio</p>
              <h1 className="text-lg font-bold">Alex Stone</h1>
            </div>
          </Link>

          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => {
              const active = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`rounded-sm border px-3 py-2 text-sm font-medium transition ${
                    active
                      ? 'border-[#1f1a14] bg-[#1f1a14] text-[#f7edbf]'
                      : 'border-[#1f1a14] bg-[#f7edbf] hover:bg-[#efe1b5]'
                  }`}
                >
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="px-4 py-6 sm:px-6 sm:py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/publications" element={<PublicationsPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>

      <footer className="border-t border-[#1f1a14] bg-[#f4d06f] px-4 py-4 text-center text-sm sm:px-6">
        © 2026 Alex Stone · Built for internships & research opportunities
      </footer>
    </>
  )
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs uppercase tracking-[0.4em] text-[#7a5b2e]">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
    </div>
  )
}

function HomePage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-6 border border-[#1f1a14] bg-[#f8f1d0] p-6 md:grid-cols-[1.3fr_0.9fr] md:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.5em] text-[#7a5b2e]">Aspiring software engineer</p>
          <h2 className="mt-3 text-4xl font-black uppercase leading-tight sm:text-5xl">
            Building thoughtful tech for people.
          </h2>
          <p className="mt-4 max-w-2xl text-base text-[#433a2b]">
            I’m a computer science student interested in product engineering, data-driven design, and creating tools that make complex problems feel manageable.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/projects" className="rounded-sm border border-[#1f1a14] bg-[#1f1a14] px-5 py-3 text-sm font-semibold text-[#f7edbf]">
              View Projects
            </Link>
            <Link to="/contact" className="rounded-sm border border-[#1f1a14] px-5 py-3 text-sm font-semibold">
              Contact Me
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-[#1f1a14] bg-[#f4d06f] p-5">
          <div>
            <p className="text-xs uppercase tracking-[0.4em]">Currently</p>
            <p className="mt-2 text-2xl font-bold">Open to 2026 internships</p>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="border border-[#1f1a14] bg-[#f7edbf] p-3">
              <p className="text-2xl font-bold">3+</p>
              <p className="text-xs uppercase">Projects</p>
            </div>
            <div className="border border-[#1f1a14] bg-[#f7edbf] p-3">
              <p className="text-2xl font-bold">2</p>
              <p className="text-xs uppercase">Internships</p>
            </div>
            <div className="border border-[#1f1a14] bg-[#f7edbf] p-3">
              <p className="text-2xl font-bold">5</p>
              <p className="text-xs uppercase">Papers</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <div className="border border-[#1f1a14] bg-[#f8f1d0] p-6">
          <SectionTitle eyebrow="About" title="What I care about" />
          <p className="text-[#433a2b]">
            I enjoy combining engineering, design, and communication to solve problems that have real impact. My work sits at the intersection of software development, analytics, and product thinking.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['JavaScript', 'TypeScript', 'React', 'Python', 'UI/UX'].map((skill) => (
              <span key={skill} className="border border-[#1f1a14] bg-[#f7edbf] px-3 py-1 text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="border border-[#1f1a14] bg-[#f4d06f] p-6">
          <SectionTitle eyebrow="Highlights" title="Recent work" />
          <ul className="space-y-3 text-sm">
            <li className="border-b border-[#1f1a14] pb-2">Built dashboards that improved stakeholder visibility</li>
            <li className="border-b border-[#1f1a14] pb-2">Mentored peers through technical workshops and code reviews</li>
            <li>Published research on human-centered AI systems</li>
          </ul>
        </div>
      </section>

      <section className="border border-[#1f1a14] bg-[#f8f1d0] p-6">
        <SectionTitle eyebrow="Featured" title="Projects" />
        <div className="grid gap-4 md:grid-cols-3">
          {featuredProjects.map((project) => (
            <div key={project.title} className="border border-[#1f1a14] bg-[#f7edbf] p-4">
              <h3 className="font-semibold">{project.title}</h3>
              <p className="mt-2 text-sm text-[#433a2b]">{project.summary}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="text-xs uppercase tracking-wide text-[#7a5b2e]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function ProjectsPage() {
  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Work" title="Projects" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {featuredProjects.map((project) => (
          <div key={project.title} className="border border-[#1f1a14] bg-[#f8f1d0] p-5">
            <h3 className="text-xl font-bold">{project.title}</h3>
            <p className="mt-2 text-sm text-[#433a2b]">{project.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span key={tag} className="border border-[#1f1a14] bg-[#f7edbf] px-2 py-1 text-xs uppercase">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ExperiencePage() {
  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Timeline" title="Experience" />
      <div className="space-y-4">
        {experiences.map((exp) => (
          <div key={exp.role} className="border border-[#1f1a14] bg-[#f8f1d0] p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xl font-bold">{exp.role}</h3>
                <p className="text-sm text-[#7a5b2e]">{exp.company}</p>
              </div>
              <p className="text-sm font-semibold">{exp.period}</p>
            </div>
            <p className="mt-3 text-sm text-[#433a2b]">{exp.details}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function PublicationsPage() {
  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Research" title="Publications" />
      <div className="space-y-4">
        {publications.map((pub) => (
          <div key={pub.title} className="border border-[#1f1a14] bg-[#f8f1d0] p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-bold">{pub.title}</h3>
              <span className="text-sm font-semibold">{pub.year}</span>
            </div>
            <p className="mt-2 text-sm text-[#7a5b2e]">{pub.venue}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function BlogPage() {
  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Notes" title="Blog" />
      <div className="grid gap-4 md:grid-cols-2">
        {blogs.map((post) => (
          <article key={post.title} className="border border-[#1f1a14] bg-[#f8f1d0] p-5">
            <p className="text-xs uppercase tracking-[0.4em] text-[#7a5b2e]">{post.date}</p>
            <h3 className="mt-2 text-xl font-bold">{post.title}</h3>
            <p className="mt-2 text-sm text-[#433a2b]">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

function ContactPage() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
      <div className="border border-[#1f1a14] bg-[#f8f1d0] p-6">
        <SectionTitle eyebrow="Reach out" title="Contact" />
        <ul className="space-y-3 text-sm">
          <li><span className="font-semibold">Email:</span> alex.stone@email.com</li>
          <li><span className="font-semibold">Phone:</span> +1 (555) 123-4567</li>
          <li><span className="font-semibold">Location:</span> Seattle, WA</li>
        </ul>
      </div>

      <div className="border border-[#1f1a14] bg-[#f4d06f] p-6">
        <SectionTitle eyebrow="Social" title="Links" />
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'GitHub', href: 'https://github.com' },
            { label: 'LinkedIn', href: 'https://linkedin.com' },
            { label: 'X / Twitter', href: 'https://x.com' },
            { label: 'Email', href: 'mailto:alex.stone@email.com' },
          ].map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="border border-[#1f1a14] bg-[#f7edbf] px-4 py-3 text-center text-sm font-semibold"
            >
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
