import { Reveal } from '../ui/motion-primitives'

// Mirrors the Technical Skills block of public/resume.pdf.
const skills = [
  { group: 'Languages', items: 'Python, TypeScript, JavaScript, Kotlin, Java, C++, SQL, Dart' },
  {
    group: 'AI and ML',
    items: 'PyTorch, PyTorch Geometric, TensorFlow, Keras, OpenCV, YOLOv8, graph neural networks, CNNs, transfer learning, Gemini, NetworkX, Pandas, NumPy',
  },
  {
    group: 'Web and mobile',
    items: 'React, Next.js, Node.js, Hono, FastAPI, Vite, Astro, Tailwind CSS, Android, Jetpack Compose, Flutter',
  },
  {
    group: 'Cloud and data',
    items: 'Cloudflare Workers (D1, R2, Queues), AWS, Firebase, Supabase, PostgreSQL, Docker, GitHub Actions, Vercel, Vitest, Playwright',
  },
]

export function SectionAbout() {
  return (
    <section id="about" className="pt-28 md:pt-40">
      <div className="shell grid gap-12 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16">
        <Reveal>
          <h2 className="text-[clamp(2.5rem,5.5vw,4rem)] font-semibold leading-none tracking-[-0.03em]">About</h2>
        </Reveal>

        <div>
          <Reveal className="max-w-2xl space-y-5 text-[1.1rem] leading-relaxed text-ink-2">
            <p>
              I&apos;m a final year Computer Science (AI and ML) student at VIT Chennai. Most of my
              time goes into Postmochi, where I lead engineering: the architecture, a serverless
              backend on Cloudflare, integrations with eight social networks and the AI features
              built on Gemini.
            </p>
            <p>
              Before that I spent a summer at URSC, ISRO, training a graph neural network to route
              data across LEO satellites. I also ship Android apps on my own, and I prefer research
              that ends in something you can run.
            </p>
          </Reveal>

          <Reveal delay={0.05} className="mt-14">
            <h3 className="text-xl font-semibold tracking-[-0.01em]">Skills</h3>
            <dl className="mt-4">
              {skills.map((s) => (
                <div key={s.group} className="grid gap-1 border-t border-line py-4 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-medium">{s.group}</dt>
                  <dd className="leading-relaxed text-ink-2">{s.items}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.05} className="mt-14">
            <h3 className="text-xl font-semibold tracking-[-0.01em]">Education</h3>
            <div className="mt-4 grid gap-1 border-t border-line py-4 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
              <p className="meta pt-1">Aug 2023 to May 2027</p>
              <div>
                <p className="font-medium">Vellore Institute of Technology, Chennai</p>
                <p className="mt-1 leading-relaxed text-ink-2">
                  B.Tech in Computer Science and Engineering, specialising in AI and ML. CGPA 8.73
                  out of 10.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
