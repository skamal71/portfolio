import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import portrait2 from './assets/picture.jpg'
import resumePdf from './assets/palantir_ms_kamal_resume.pdf'
import barcelonaPhoto from './assets/barcelona.jpg'
import barcelonaPresentation from './assets/barcelona2.jpg'
import barcelonaResearch from './assets/barcelona3.jpg'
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

function getWaveY(wave: WavePattern, progress: number, elapsedSeconds: number) {
  return (
    50 +
    wave.amplitude *
      Math.sin(progress * Math.PI * 2 * wave.frequency + wave.phase - elapsedSeconds * 2) +
    wave.secondaryAmplitude *
      Math.sin(progress * Math.PI * 4 + wave.secondaryPhase - elapsedSeconds * 1.2)
  )
}

function getWavePath(wave: WavePattern, elapsedSeconds: number) {
  const points = Array.from({ length: 81 }, (_, pointIndex) => {
    const x = (pointIndex / 80) * 1000
    const progress = pointIndex / 80
    const y = getWaveY(wave, progress, elapsedSeconds)

    return `${pointIndex === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(2)}`
  })

  return points.join(' ')
}

type CursorPosition = { x: number; y: number }

function getDistanceToSegment(
  point: CursorPosition,
  start: CursorPosition,
  end: CursorPosition,
) {
  const deltaX = end.x - start.x
  const deltaY = end.y - start.y
  const lengthSquared = deltaX * deltaX + deltaY * deltaY
  const projection =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(1, ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) / lengthSquared),
        )
  const nearestX = start.x + projection * deltaX
  const nearestY = start.y + projection * deltaY

  return Math.hypot(point.x - nearestX, point.y - nearestY)
}

function updateWaveGlow(
  button: HTMLButtonElement,
  svg: SVGSVGElement,
  wave: WavePattern,
  elapsedSeconds: number,
  cursor: CursorPosition,
) {
  const svgBounds = svg.getBoundingClientRect()
  if (svgBounds.width === 0 || svgBounds.height === 0) return

  const cursorPoint = {
    x: cursor.x - svgBounds.left,
    y: cursor.y - svgBounds.top,
  }
  const progress = Math.max(0, Math.min(1, cursorPoint.x / svgBounds.width))
  const currentSegment = Math.min(79, Math.floor(progress * 80))
  let closestDistance = Number.POSITIVE_INFINITY

  for (
    let segment = Math.max(0, currentSegment - 2);
    segment <= Math.min(79, currentSegment + 2);
    segment += 1
  ) {
    const startProgress = segment / 80
    const endProgress = (segment + 1) / 80
    const start = {
      x: startProgress * svgBounds.width,
      y: (getWaveY(wave, startProgress, elapsedSeconds) / 100) * svgBounds.height,
    }
    const end = {
      x: endProgress * svgBounds.width,
      y: (getWaveY(wave, endProgress, elapsedSeconds) / 100) * svgBounds.height,
    }
    closestDistance = Math.min(closestDistance, getDistanceToSegment(cursorPoint, start, end))
  }

  const buttonBounds = button.getBoundingClientRect()
  button.style.setProperty('--shine-x', `${cursor.x - buttonBounds.left}px`)
  button.style.setProperty('--shine-y', `${cursor.y - buttonBounds.top}px`)
  button.style.setProperty('--shine-opacity', closestDistance <= 14 ? '1' : '0')
}

function InteractiveWave() {
  const [wave, setWave] = useState(createWavePattern)
  const pathRef = useRef<SVGPathElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const cursorRef = useRef<CursorPosition | null>(null)

  useEffect(() => {
    const path = pathRef.current
    const button = buttonRef.current
    const svg = svgRef.current
    if (!path || !button || !svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frameId = 0
    let startTime: number | undefined
    const animate = (timestamp: number) => {
      startTime ??= timestamp
      const elapsedSeconds = (timestamp - startTime) / 1000
      path.setAttribute('d', getWavePath(wave, elapsedSeconds))
      if (cursorRef.current) {
        updateWaveGlow(button, svg, wave, elapsedSeconds, cursorRef.current)
      }
      frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [wave])

  return (
    <button
      type="button"
      ref={buttonRef}
      className="wave-redraw"
      aria-label="Draw a new wave pattern"
      //title="Click to draw a new wave"
      onClick={() => setWave(createWavePattern())}
      onPointerMove={(event) => {
        const cursor = { x: event.clientX, y: event.clientY }
        cursorRef.current = cursor
        if (svgRef.current) {
          updateWaveGlow(event.currentTarget, svgRef.current, wave, 0, cursor)
        }
      }}
      onPointerLeave={(event) => {
        cursorRef.current = null
        event.currentTarget.style.setProperty('--shine-opacity', '0')
      }}
    >
      <svg
        ref={svgRef}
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
    <section className="mt-5 w-full rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface)] p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.25em] text-[color:var(--text-secondary)]">Mini arcade</p>
          <h3 className="text-sm font-bold">Snake</h3>
        </div>
        <p className="text-sm font-semibold">Score: {score}</p>
      </div>

      <div
        className="mt-3 grid aspect-[5/2] gap-0.5 rounded-md border border-[color:var(--border-color)] bg-[color:var(--board-bg)] p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--focus-color)]"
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
                  ? 'snake-head'
                  : snakeIndex > 0
                    ? 'snake-body'
                    : isFood
                      ? 'rounded-full snake-food'
                      : 'snake-empty'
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
        <p className="text-xs text-[color:var(--text-secondary)]" aria-live="polite">
          {statusText}
        </p>
        <button
          type="button"
          onClick={startGame}
          className="rounded-md border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[color:var(--surface-hover-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--focus-color)]"
        >
          {status === 'ready' ? 'Start game' : status === 'playing' ? 'Restart' : 'Play again'}
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-[color:var(--text-muted)]">Arrow keys or touch</span>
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
    role: 'Technical Lead / Research Assistant',
    company: 'Collective Resilience Lab, Swarthmore College',
    period: 'May 2025 – Dec 2025',
    details:
      'Built TargetPractice, a full-stack LLM platform simulating adversarial scam conversations, and ran a 150-participant study showing statistically significant gains in scam recognition (p < .05). Work produced two papers (ACM CUI 2025, ACM CHI 2026).',
  },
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
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <div className="min-h-screen bg-[color:var(--page-bg)] text-[color:var(--text-primary)]">
      <AppShell
        theme={theme}
        onToggleTheme={() => setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))}
      />
    </div>
  )
}

function AppShell({
  theme,
  onToggleTheme,
}: {
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}) {
  const location = useLocation()

  return (
    <>
      <header className="border-b border-[color:var(--border-color)] bg-[color:var(--surface-header)]">
        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] text-sm font-bold uppercase">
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
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--nav-hover-shadow)] ${
                    active
                      ? 'border-[color:var(--border-strong)] bg-[color:var(--surface-selected)] text-[color:var(--text-primary)] hover:bg-[color:var(--surface-hover)]'
                      : 'border-[color:var(--border-color)] bg-[color:var(--surface)] text-[color:var(--text-primary)] hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:text-[color:var(--text-primary)]'
                  }`}
                >
                  {item.name}
                </Link>
              )
            })}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={theme === 'dark'}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface)] px-3 py-2 text-sm font-medium text-[color:var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:shadow-[var(--nav-hover-shadow)]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18h6m-5 3h4m-3-3v-1a2 2 0 0 0-.9-1.7 7 7 0 1 1 7.8 0 2 2 0 0 0-.9 1.7v1" />
              </svg>
            </button>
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

      <footer className="border-t border-[color:var(--border-color)] bg-[color:var(--surface-header)] px-4 py-4 text-center text-sm sm:px-6">
        © 2026 Sajid Kamal 
      </footer>
    </>
  )
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs uppercase tracking-[0.4em] text-[color:var(--text-secondary)]">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
    </div>
  )
}

function HomePage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-6 rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface)] p-6 md:grid-cols-[1.3fr_0.9fr] md:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.5em] text-[color:var(--text-secondary)]">Software engineer &amp; researcher</p>
          <h2 className="mt-3 text-4xl font-black uppercase leading-tight sm:text-5xl">
            Building reliable systems and thoughtful research.
          </h2>
          <p className="mt-4 max-w-2xl text-base text-[color:var(--text-secondary)]">
            I am currently a graduate student at Pennsylvania State University. My research area is: Cybersecurity, Data Privacy, &amp; Machine Learning. I am currently looking for research and internship opportunities for the summer 2027.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/projects" className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface-selected)] px-5 py-3 text-sm font-semibold text-[color:var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:text-[color:var(--text-primary)] hover:shadow-[var(--card-hover-shadow)]">
              View Projects
            </Link>
            <Link to="/contact" className="rounded-lg border border-[color:var(--border-color)] px-5 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:text-[color:var(--text-primary)] hover:shadow-[var(--card-hover-shadow)]">
              Contact Me
            </Link>
          </div>
          <SnakeGame />
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] p-5">
          <figure className="portrait-frame mx-auto mb-5 aspect-square w-full max-w-64 overflow-hidden border border-[color:var(--border-color)]">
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
            <div className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface)] p-3">
              <p className="text-2xl font-bold">4+</p>
              <p className="text-xs uppercase">Projects</p>
            </div>
            <div className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface)] p-3">
              <p className="text-2xl font-bold">2</p>
              <p className="text-xs uppercase">Internships</p>
            </div>
            <div className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface)] p-3">
              <p className="text-2xl font-bold">3</p>
              <p className="text-xs uppercase">Papers</p>
            </div>
          </div>
        </div>
      </section>

      <InteractiveWave />

      <section className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface)] p-6">
          <SectionTitle eyebrow="About" title="What I work on" />
          <p className="text-[color:var(--text-secondary)]">
            My work spans production software engineering, machine learning, and differential privacy. I&rsquo;ve shipped infrastructure at Amazon, built systems from scratch (a compiler, an operating system), and published research on LLMs and privacy. I care about writing correct, maintainable code and backing claims with real evaluation.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Python', 'C/C++', 'Java', 'Kotlin', 'TypeScript', 'PyTorch', 'AWS'].map((skill) => (
              <span key={skill} className="rounded-md border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] px-3 py-1 text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] p-6">
          <SectionTitle eyebrow="Highlights" title="Recent Experience" />
          <div className="flex items-start gap-3">
            <figure className="w-1/3">
              <img
                src={barcelonaPhoto}
                alt="ACM CHI 2026 welcome sign in Barcelona, Spain"
                className="aspect-[9/16] w-full rounded-lg border border-[color:var(--border-color)] object-cover object-[center_32%]"
              />
              <figcaption className="mt-2 text-xs text-[color:var(--text-secondary)]">
                ACM CHI 2026 · Barcelona, Spain
              </figcaption>
            </figure>
            <div className="w-1/3 space-y-3">
              <figure>
                <img
                  src={barcelonaPresentation}
                  alt="ScamPilot research presentation at ACM CHI 2026"
                  className="aspect-[4/3] w-full rounded-lg border border-[color:var(--border-color)] object-cover"
                />
                <figcaption className="mt-2 text-xs text-[color:var(--text-secondary)]">
                  Presenting ScamPilot
                </figcaption>
              </figure>
              <figure>
                <img
                  src={barcelonaResearch}
                  alt="ScamPilot research team at ACM CHI 2026"
                  className="aspect-[4/3] w-full rounded-lg border border-[color:var(--border-color)] object-cover"
                />
                <figcaption className="mt-2 text-xs text-[color:var(--text-secondary)]">
                  ScamPilot research team
                </figcaption>
              </figure>
            </div>
          </div>
          <p className="mt-4 text-sm text-[color:var(--text-secondary)]">
            I recently attended ACM SIGCHI in Barcelona, Spain to present my research work in the
            intersection of LLM and HCI.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface)] p-6">
        <SectionTitle eyebrow="Featured" title="Projects & Publications" />
        <h3 className="mb-3 text-xl font-semibold">Publications</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {publications.map((publication) => (
            <article
              key={publication.title}
              className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:shadow-[var(--card-hover-shadow)]"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <h4 className="font-semibold">
                  {publication.link ? (
                    <a
                      href={publication.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-[color:var(--border-strong)] underline-offset-4 hover:decoration-[color:var(--text-primary)]"
                    >
                      {publication.title}
                    </a>
                  ) : (
                    publication.title
                  )}
                </h4>
                <span className="text-sm font-semibold text-[color:var(--text-secondary)]">{publication.year}</span>
              </div>
              <p className="mt-2 text-sm text-[color:var(--text-secondary)]">{publication.venue}</p>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <h3 className="mb-3 text-xl font-semibold">Projects</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {featuredProjects.map((project) => (
              <a
                key={project.title}
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:shadow-[var(--card-hover-shadow)]"
              >
                <h3 className="font-semibold">{project.title}</h3>
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">{project.summary}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span key={tag} className="text-xs uppercase tracking-wide text-[color:var(--text-secondary)]">
                      {tag}
                    </span>
                  ))}
                </div>
              </a>
            ))}
          </div>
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
            className="block rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[color:var(--surface-raised)] hover:shadow-[var(--card-hover-shadow)]"
          >
            <h3 className="text-xl font-bold">{project.title}</h3>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">{project.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span key={tag} className="rounded-md border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] px-2 py-1 text-xs uppercase">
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
          <div key={exp.role + exp.period} className="rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface)] p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xl font-bold">{exp.role}</h3>
                <p className="text-sm text-[color:var(--text-secondary)]">{exp.company}</p>
              </div>
              <p className="text-sm font-semibold">{exp.period}</p>
            </div>
            <p className="mt-3 text-sm text-[color:var(--text-secondary)]">{exp.details}</p>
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
          <div key={pub.title} className="rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface)] p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-bold">
                {pub.link ? (
                  <a href={pub.link} target="_blank" rel="noopener noreferrer" className="underline decoration-[color:var(--border-strong)] underline-offset-4 transition hover:text-[color:var(--text-primary)] hover:decoration-[color:var(--text-primary)]">
                    {pub.title}
                  </a>
                ) : (
                  pub.title
                )}
              </h3>
              <span className="text-sm font-semibold">{pub.year}</span>
            </div>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">{pub.venue}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ContactPage() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
      <div className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface)] p-6">
        <SectionTitle eyebrow="Reach out" title="Contact" />
        <ul className="space-y-3 text-sm">
          <li><span className="font-semibold">Email:</span> sazidkamal71@gmail.com</li>
          <li><span className="font-semibold">Phone:</span> +1 (610) 604-XXXX</li>
          <li><span className="font-semibold">Location:</span> State College, PA</li>
        </ul>
      </div>

      <div className="rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] p-6">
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
              className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface)] px-4 py-3 text-center text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:text-[color:var(--text-primary)] hover:shadow-[var(--card-hover-shadow)]"
            >
              {social.label}
            </a>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[color:var(--border-color)] bg-[color:var(--surface)] p-6 md:col-span-2">
        <SectionTitle eyebrow="CV" title="Curriculum Vitae" />
        <p className="-mt-2 mb-4 text-sm text-[color:var(--text-secondary)]">View or download my CV as a PDF.</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={resumePdf}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-[color:var(--border-color)] bg-[color:var(--surface-raised)] px-4 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--surface-hover)] hover:shadow-[var(--card-hover-shadow)]"
          >
            View CV
          </a>
        </div>
      </div>
    </div>
  )
}

export default App
