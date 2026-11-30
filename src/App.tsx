import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import portrait from './assets/portrait.jpg'
import portrait2 from './assets/picture.jpg'
type WavePattern = {
  signature: string
  phase: number
  frequency: number
  amplitude: number
  secondaryPhase: number
  secondaryAmplitude: number
}

const seenWaveSignatures = new Set<string>()

function createWavePattern(): WavePattern {
  let pattern: WavePattern

  do {
    pattern = {
      phase: Math.random() * Math.PI * 2,
      frequency: 1.2 + Math.random() * 2.8,
      amplitude: 10 + Math.random() * 13,
      secondaryPhase: Math.random() * Math.PI * 2,
      secondaryAmplitude: 4 + Math.random() * 8,
      signature: '',
    }
    pattern.signature = getWavePath(pattern, 0)
  } while (seenWaveSignatures.has(pattern.signature))

  seenWaveSignatures.add(pattern.signature)
  return pattern
}

function getWavePath(wave: WavePattern, elapsedSeconds: number) {
  const points = Array.from({ length: 81 }, (_, pointIndex) => {
    const x = (pointIndex / 80) * 1000
    const progress = pointIndex / 80
    const y =
      50 +
      wave.amplitude *
        Math.sin(progress * Math.PI * 2 * wave.frequency + wave.phase - elapsedSeconds * 2) +
      wave.secondaryAmplitude *
        Math.sin(progress * Math.PI * 4 + wave.secondaryPhase - elapsedSeconds * 1.2)

    return `${pointIndex === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(2)}`
  })

  return points.join(' ')
}

function InteractiveWave() {
  const [wave, setWave] = useState(createWavePattern)
  const pathRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const path = pathRef.current
    if (!path || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frameId = 0
    let startTime: number | undefined
    const animate = (timestamp: number) => {
      startTime ??= timestamp
      path.setAttribute('d', getWavePath(wave, (timestamp - startTime) / 1000))
      frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [wave])

  return (
    <button
      type="button"
      className="wave-redraw"
      aria-label="Draw a new wave pattern"
      title="Click to draw a new wave"
      onClick={() => setWave(createWavePattern())}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty('--shine-x', `${event.clientX - bounds.left}px`)
        event.currentTarget.style.setProperty('--shine-y', `${event.clientY - bounds.top}px`)
      }}
    >
      <svg
        key={wave.signature}
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        role="img"
        aria-label="Generated white wave. Click to draw a different wave."
      >
        <path ref={pathRef} d={getWavePath(wave, 0)} className="wave-line" />
      </svg>
    </button>
  )
}

type Point = { x: number; y: number }
type GameStatus = 'ready' | 'playing' | 'over' | 'won'

const BOARD_COLUMNS = 20
const BOARD_ROWS = 8
const INITIAL_SNAKE: Point[] = [
  { x: 5, y: 4 },
  { x: 4, y: 4 },
  { x: 3, y: 4 },
]
const INITIAL_FOOD: Point = { x: 15, y: 4 }
const KEY_DIRECTIONS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
}

function findFood(snake: Point[]): Point | null {
  const freeCells: Point[] = []

  for (let y = 0; y < BOARD_ROWS; y += 1) {
    for (let x = 0; x < BOARD_COLUMNS; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        freeCells.push({ x, y })
      }
    }
  }

  if (freeCells.length === 0) return null
  return freeCells[Math.floor(Math.random() * freeCells.length)]
}

function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE)
  const [food, setFood] = useState(INITIAL_FOOD)
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState<GameStatus>('ready')
  const directionRef = useRef<Point>({ x: 1, y: 0 })
  const queuedDirectionRef = useRef<Point>({ x: 1, y: 0 })

  const queueDirection = (direction: Point) => {
    const current = directionRef.current
    if (direction.x === -current.x && direction.y === -current.y) return
    queuedDirectionRef.current = direction
  }

  const startGame = () => {
    const nextSnake = INITIAL_SNAKE.map((segment) => ({ ...segment }))
    const nextFood = findFood(nextSnake)
    if (!nextFood) {
      setStatus('won')
      return
    }

    directionRef.current = { x: 1, y: 0 }
    queuedDirectionRef.current = { x: 1, y: 0 }
    setSnake(nextSnake)
    setFood(nextFood)
    setScore(0)
    setStatus('playing')
  }

  useEffect(() => {
    if (status !== 'playing') return

    const intervalId = window.setInterval(() => {
      const direction = queuedDirectionRef.current
      const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y,
      }
      const eatsFood = head.x === food.x && head.y === food.y
      const body = eatsFood ? snake : snake.slice(0, -1)
      const hitWall =
        head.x < 0 ||
        head.x >= BOARD_COLUMNS ||
        head.y < 0 ||
        head.y >= BOARD_ROWS
      const hitSnake = body.some((segment) => segment.x === head.x && segment.y === head.y)

      if (hitWall || hitSnake) {
        setStatus('over')
        return
      }

      const nextSnake = eatsFood
        ? [head, ...snake]
        : [head, ...snake.slice(0, -1)]
      directionRef.current = direction
      setSnake(nextSnake)

      if (eatsFood) {
        setScore((currentScore) => currentScore + 1)
        const nextFood = findFood(nextSnake)
        if (nextFood) {
          setFood(nextFood)
        } else {
          setStatus('won')
        }
      }
    }, 160)

    return () => window.clearInterval(intervalId)
  }, [food, snake, status])

  const statusText = {
    ready: 'Ready',
    playing: 'Playing',
    over: 'Game over',
    won: 'You win!',
  }[status]

  return (
    <section className="mt-5 w-full rounded-lg border border-[#8b75ad] bg-[#1a1028]/80 p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.25em] text-[#c4b5fd]">Mini arcade</p>
          <h3 className="text-sm font-bold">Snake</h3>
        </div>
        <p className="text-sm font-semibold">Score: {score}</p>
      </div>

      <div
        className="mt-3 grid aspect-[5/2] gap-0.5 rounded-md border border-[#8b75ad] bg-[#10081a] p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c4b5fd]"
        role="group"
        aria-label="Snake game board"
        aria-describedby="snake-instructions"
        tabIndex={0}
        style={{
          gridTemplateColumns: `repeat(${BOARD_COLUMNS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${BOARD_ROWS}, minmax(0, 1fr))`,
        }}
        onKeyDown={(event) => {
          const direction = KEY_DIRECTIONS[event.key]
          if (!direction) return
          event.preventDefault()
          queueDirection(direction)
        }}
      >
        {Array.from({ length: BOARD_COLUMNS * BOARD_ROWS }, (_, index) => {
          const x = index % BOARD_COLUMNS
          const y = Math.floor(index / BOARD_COLUMNS)
          const snakeIndex = snake.findIndex((segment) => segment.x === x && segment.y === y)
          const isFood = food.x === x && food.y === y

          return (
            <span
              key={index}
              aria-hidden="true"
              className={`rounded-[2px] ${
                snakeIndex === 0
                  ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]'
                  : snakeIndex > 0
                    ? 'bg-[#a855f7]'
                    : isFood
                      ? 'rounded-full bg-[#f472b6] shadow-[0_0_8px_rgba(244,114,182,0.8)]'
                      : 'bg-[#2e2140]'
              }`}
            />
          )
        })}
      </div>

      <p id="snake-instructions" className="sr-only">
        Use the arrow keys while the game board is focused, or use the directional buttons.
        Avoid the walls and your own tail.
      </p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-[#d8cef0]" aria-live="polite">
          {statusText}
        </p>
        <button
          type="button"
          onClick={startGame}
          className="rounded-md border border-[#c4b5fd] bg-[#3b1c71] px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[#4c1d95] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ede9fe]"
        >
          {status === 'ready' ? 'Start game' : status === 'playing' ? 'Restart' : 'Play again'}
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-[#a99bb8]">Arrow keys or touch</span>
        <div className="grid grid-cols-3 gap-1" aria-label="Touch controls">
          <span />
          <button
            type="button"
            aria-label="Move up"
            onClick={() => queueDirection(KEY_DIRECTIONS.ArrowUp)}
            className="snake-control"
          >
            ↑
          </button>
          <span />
          <button
            type="button"
            aria-label="Move left"
            onClick={() => queueDirection(KEY_DIRECTIONS.ArrowLeft)}
            className="snake-control"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Move down"
            onClick={() => queueDirection(KEY_DIRECTIONS.ArrowDown)}
            className="snake-control"
          >
            ↓
          </button>
          <button
            type="button"
            aria-label="Move right"
            onClick={() => queueDirection(KEY_DIRECTIONS.ArrowRight)}
            className="snake-control"
          >
            →
          </button>
        </div>
      </div>
    </section>
  )
}

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Projects', path: '/projects' },
  { name: 'Experience', path: '/experience' },
  { name: 'Publications', path: '/publications' },
  { name: 'Contact', path: '/contact' },
]

const featuredProjects = [
  {
    title: 'Image Classification: CNN vs. Linear Baselines',
    summary:
      'Led model development for a 3-person team, training a CNN in PyTorch on 22,500+ images to 86% test accuracy, outperforming logistic-regression baselines (78%/73%) on an identical split.',
    tags: ['Python', 'PyTorch', 'scikit-learn'],
    link: 'https://github.com/skamal71/Final-Project-hzhang4-skamal1-nbrobbe1-main',
  },
  {
    title: 'Optimizing Compiler for a Functional Language',
    summary:
      'Built a full compiler in OCaml translating a custom functional language to x86-64 assembly — lexing, parsing, static type checking, code generation, closures, and channel-based parallelism.',
    tags: ['OCaml', 'x86-64', 'Menhir'],
    link: 'https://github.com/skamal71/compiler',
  },
  {
    title: 'Differential Privacy Metadata Release',
    summary:
      'Built a DP research pipeline (Laplace and Gaussian/zCDP) that selects metadata fields under a fixed privacy budget via a dynamic-programming knapsack, evaluated with Monte Carlo trials. Paper under review at PETS 2027.',
    tags: ['Python', 'NumPy', 'SciPy'],
    link: 'https://github.com/skamal71/Metadata_Release_DP',
  },
  {
    title: 'TargetPractice',
    summary:
      'Built a full-stack Next.js platform simulating adversarial scam conversations via three interacting LLM personas, with modular APIs, JWT auth, and a MongoDB schema. Presented at ACM CHI 2026.',
    tags: ['Next.js', 'TypeScript', 'LLM', 'MongoDB'],
    link: 'https://arxiv.org/abs/2601.22426',
  },
]

const experiences = [
  {
    role: 'Software Development Engineering Intern',
    company: 'Amazon.com Services LLC — Payments Organization',
    period: 'May 2024 – Aug 2024',
    details:
      'Integrated AWS X-Ray distributed tracing into the Payment Service to surface latency and bottlenecks, improving monthly ticket throughput by 12.5%. Shipped an AspectJ-based AOP library letting other teams adopt tracing via a single @AWSXRayTrace annotation.',
  },
  {
    role: 'Software Development Engineering Intern',
    company: 'Amazon.com Services LLC — Payments Organization',
    period: 'May 2023 – Aug 2023',
    details:
      'Corrected authorization processing for 385,000+ transactions by fixing zip-code formatting defects across the legacy and PSXT Amex plugins. Built callback-URI handling and a FORCE_APPROVE path during the plugin migration from legacy PCES to PSXT.',
  },
  {
    role: 'Technical Lead / Research Assistant',
    company: 'Collective Resilience Lab, Swarthmore College',
    period: 'May 2025 – Dec 2025',
    details:
      'Built TargetPractice, a full-stack LLM platform simulating adversarial scam conversations, and ran a 150-participant study showing statistically significant gains in scam recognition (p < .05). Work produced two papers (ACM CUI 2025, ACM CHI 2026).',
  },
]

const publications = [
  {
    title: 'Modeling Metadata Release Under Differential Privacy',
    venue: 'Proceedings on Privacy Enhancing Technologies (PETS) — under review',
    year: '2027',
    link: '',
  },
  {
    title: 'TargetPractice: Simulating Conversations with LLMs can Protect Against Online Scams',
    venue: 'ACM CHI Conference on Human Factors in Computing Systems',
    year: '2026',
    link: 'https://arxiv.org/abs/2601.22426',
  },
  {
    title: 'Promoting Online Safety by Simulating Unsafe Conversations with LLMs',
    venue: 'ACM Conversational User Interfaces (CUI) Workshop',
    year: '2025',
    link: 'https://arxiv.org/abs/2507.22267',
  },
]

function App() {
  return (
    <div className="min-h-screen bg-[#1a1028] text-[#ede9fe]">
      <AppShell />
    </div>
  )
}

function AppShell() {
  const location = useLocation()

  return (
    <>
      <header className="border-b border-[#c4b5fd] bg-[#2e1065]">
        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#c4b5fd] bg-[#3b1c71] text-sm font-bold uppercase">
              SK
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em]">Portfolio</p>
              <h1 className="text-lg font-bold">Sajid Kamal</h1>
            </div>
          </Link>

          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => {
              const active = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_16px_rgba(237,233,254,0.3)] ${
                    active
                      ? 'border-[#ede9fe] bg-[#c4b5fd] text-[#1a1028] hover:bg-[#ede9fe]'
                      : 'border-[#c4b5fd] bg-[#24143b] text-[#ede9fe] hover:border-[#ede9fe] hover:bg-[#ede9fe] hover:text-[#1a1028]'
                  }`}
                >
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>

      <main key={location.pathname} className="page-transition px-4 py-6 sm:px-6 sm:py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/publications" element={<PublicationsPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>

      <footer className="border-t border-[#c4b5fd] bg-[#2e1065] px-4 py-4 text-center text-sm sm:px-6">
        © 2026 Sajid Kamal 
      </footer>
    </>
  )
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs uppercase tracking-[0.4em] text-[#c4b5fd]">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
    </div>
  )
}

function HomePage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-6 rounded-xl border border-[#c4b5fd] bg-[#24143b] p-6 md:grid-cols-[1.3fr_0.9fr] md:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.5em] text-[#c4b5fd]">Software engineer &amp; researcher</p>
          <h2 className="mt-3 text-4xl font-black uppercase leading-tight sm:text-5xl">
            Building reliable systems and thoughtful research.
          </h2>
          <p className="mt-4 max-w-2xl text-base text-[#d8cef0]">
            I am currently a graduate student at Pennsylvania State University. My research area is: Cybersecurity, Data Privacy, &amp; Machine Learning. I am currently looking for research and internship opportunities for the summer 2027.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/projects" className="rounded-lg border border-[#c4b5fd] bg-[#a855f7] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ede9fe] hover:bg-[#ede9fe] hover:text-[#1a1028] hover:shadow-[0_0_18px_rgba(237,233,254,0.4)]">
              View Projects
            </Link>
            <Link to="/contact" className="rounded-lg border border-[#c4b5fd] px-5 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ede9fe] hover:bg-[#ede9fe] hover:text-[#1a1028] hover:shadow-[0_0_18px_rgba(237,233,254,0.4)]">
              Contact Me
            </Link>
          </div>
          <SnakeGame />
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#c4b5fd] bg-[#3b1c71] p-5">
          <figure className="portrait-frame mx-auto mb-5 aspect-square w-full max-w-64 overflow-hidden border border-[#c4b5fd]">
            <img
              src={portrait2}
              alt="Sajid Kamal"
              className="h-full w-full object-cover object-[center_72%]"
            />
          </figure>
          <div>
            <p className="text-xs uppercase tracking-[0.4em]">Currently</p>
            <p className="mt-2 text-2xl font-bold">Seeking 2027 summer research &amp; internship opportunities</p>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-[#c4b5fd] bg-[#24143b] p-3">
              <p className="text-2xl font-bold">4+</p>
              <p className="text-xs uppercase">Projects</p>
            </div>
            <div className="rounded-lg border border-[#c4b5fd] bg-[#24143b] p-3">
              <p className="text-2xl font-bold">2</p>
              <p className="text-xs uppercase">Internships</p>
            </div>
            <div className="rounded-lg border border-[#c4b5fd] bg-[#24143b] p-3">
              <p className="text-2xl font-bold">3</p>
              <p className="text-xs uppercase">Papers</p>
            </div>
          </div>
        </div>
      </section>

      <InteractiveWave />

      <section className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-[#c4b5fd] bg-[#24143b] p-6">
          <SectionTitle eyebrow="About" title="What I work on" />
          <p className="text-[#d8cef0]">
            My work spans production software engineering, machine learning, and differential privacy. I&rsquo;ve shipped infrastructure at Amazon, built systems from scratch (a compiler, an operating system), and published research on LLMs and privacy. I care about writing correct, maintainable code and backing claims with real evaluation.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Python', 'C/C++', 'Java', 'Kotlin', 'TypeScript', 'PyTorch', 'AWS'].map((skill) => (
              <span key={skill} className="rounded-md border border-[#c4b5fd] bg-[#3b1c71] px-3 py-1 text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#c4b5fd] bg-[#3b1c71] p-6">
          <SectionTitle eyebrow="Highlights" title="Recent work" />
          <ul className="space-y-3 text-sm">
            <li> * Published research on LLMs and Differential Privacy</li>
          </ul>
        </div>
      </section>

      <section className="rounded-xl border border-[#c4b5fd] bg-[#24143b] p-6">
        <SectionTitle eyebrow="Featured" title="Projects" />
        <div className="grid gap-4 md:grid-cols-2">
          {featuredProjects.map((project) => (
            <a
              key={project.title}
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg border border-[#c4b5fd] bg-[#3b1c71] p-4 transition hover:bg-[#4c1d95]"
            >
              <h3 className="font-semibold">{project.title}</h3>
              <p className="mt-2 text-sm text-[#d8cef0]">{project.summary}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="text-xs uppercase tracking-wide text-[#c4b5fd]">
                    {tag}
                  </span>
                ))}
              </div>
            </a>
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
          <a
            key={project.title}
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className="block rounded-xl border border-[#c4b5fd] bg-[#24143b] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3b1c71] hover:shadow-[0_0_18px_rgba(237,233,254,0.35)]"
          >
            <h3 className="text-xl font-bold">{project.title}</h3>
            <p className="mt-2 text-sm text-[#d8cef0]">{project.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span key={tag} className="rounded-md border border-[#c4b5fd] bg-[#3b1c71] px-2 py-1 text-xs uppercase">
                  {tag}
                </span>
              ))}
            </div>
          </a>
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
          <div key={exp.role + exp.period} className="rounded-xl border border-[#c4b5fd] bg-[#24143b] p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xl font-bold">{exp.role}</h3>
                <p className="text-sm text-[#c4b5fd]">{exp.company}</p>
              </div>
              <p className="text-sm font-semibold">{exp.period}</p>
            </div>
            <p className="mt-3 text-sm text-[#d8cef0]">{exp.details}</p>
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
          <div key={pub.title} className="rounded-xl border border-[#c4b5fd] bg-[#24143b] p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-bold">
                {pub.link ? (
                  <a href={pub.link} target="_blank" rel="noopener noreferrer" className="underline decoration-[#c4b5fd] underline-offset-4 transition hover:text-[#ede9fe] hover:decoration-[#ede9fe]">
                    {pub.title}
                  </a>
                ) : (
                  pub.title
                )}
              </h3>
              <span className="text-sm font-semibold">{pub.year}</span>
            </div>
            <p className="mt-2 text-sm text-[#c4b5fd]">{pub.venue}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ContactPage() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
      <div className="rounded-lg border border-[#c4b5fd] bg-[#24143b] p-6">
        <SectionTitle eyebrow="Reach out" title="Contact" />
        <ul className="space-y-3 text-sm">
          <li><span className="font-semibold">Email:</span> sazidkamal71@gmail.com</li>
          <li><span className="font-semibold">Phone:</span> +1 (610) 604-2020</li>
          <li><span className="font-semibold">Location:</span> State College, PA</li>
        </ul>
      </div>

      <div className="rounded-xl border border-[#c4b5fd] bg-[#3b1c71] p-6">
        <SectionTitle eyebrow="Social" title="Links" />
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'GitHub', href: 'https://github.com/skamal71' },
            { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sajidkamal/' },
            { label: 'Portfolio', href: 'https://www.sajidkamal.com' },
            { label: 'Email', href: 'mailto:sazidkamal71@gmail.com' },
          ].map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-[#c4b5fd] bg-[#24143b] px-4 py-3 text-center text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ede9fe] hover:bg-[#ede9fe] hover:text-[#1a1028] hover:shadow-[0_0_18px_rgba(237,233,254,0.4)]"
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
