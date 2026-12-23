import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import portraitImage from '../../assets/portraits/merry-christmas.png'
import portraitImageWebp from '../../assets/portraits/merry-christmas.webp'

interface FormData {
  name: string
  reply: string
  favouriteMemory: string
}

const title = __GREETING_TITLE__ || 'Vrolijk Kerstfeest'
const message = __GREETING_MESSAGE__ || 'Ik wens je warme dagen, mooie momenten en een prachtig nieuwjaar. Bedankt dat je deel uitmaakt van mijn jaar.'
const signature = __GREETING_SIGNATURE__ || 'Met liefde,'

const GITHUB_URL = 'https://github.com/BanaantjeJowie'
const LINKEDIN_URL = 'https://www.linkedin.com/in/jo%C3%AB-boone-1b99402a9/'

function Snowfall() {
  const reduceMotion = useReducedMotion()
  const flakes = Array.from({ length: 46 }, (_, index) => ({
    id: index,
    left: `${(index * 37 + 11) % 100}%`,
    delay: `${(index % 13) * -1.7}s`,
    duration: `${11 + (index % 9) * 2}s`,
    size: `${2 + (index % 4)}px`,
  }))

  if (reduceMotion) return null
  return <div className="snowfall" aria-hidden="true">{flakes.map((flake) => <i key={flake.id} style={{ left: flake.left, animationDelay: flake.delay, animationDuration: flake.duration, width: flake.size, height: flake.size }} />)}</div>
}

function Footer() {
  return (
    <footer className="site-footer">
      <p className="footer-note">Vrolijk Kerstfeest &amp; een gelukkig nieuwjaar</p>
      <div className="footer-links">
        <a className="footer-link github" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub-profiel van Jowie">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>
          GitHub
        </a>
        <a className="footer-link linkedin" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn-profiel van Joë Boone">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" /></svg>
          LinkedIn
        </a>
      </div>
    </footer>
  )
}

function Gift({ onOpen }: { onOpen: () => void }) {
  const reduceMotion = useReducedMotion()
  const [opening, setOpening] = useState(false)

  const handleClick = () => {
    if (opening) return
    if (reduceMotion) {
      onOpen()
      return
    }
    setOpening(true)
  }

  const sparkles = Array.from({ length: 18 }, (_, index) => {
    const angle = (index / 18) * Math.PI * 2
    const distance = 78 + (index % 4) * 26
    return {
      id: index,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 34,
      delay: 0.34 + (index % 5) * 0.035,
      size: 5 + (index % 3) * 3,
      color: ['#fde68a', '#fbbf24', '#ef4444', '#22c55e', '#ffffff'][index % 5],
    }
  })

  return (
    <motion.button
      className={`gift-button${opening ? ' is-opening' : ''}`}
      onClick={handleClick}
      aria-label="Open de kerstkaart"
      initial={{ opacity: 0, y: 20 }}
      animate={opening
        ? {
            opacity: 1,
            rotate: [0, -7, 7, -6, 6, -4, 4, 0],
            y: [0, -4, -4, -8, -8, -12, -12, -18],
            scale: [1, 1.03, 1.03, 1.05, 1.05, 1.08, 1.08, 1.14],
          }
        : { opacity: 1, y: 0, rotate: 0, scale: 1 }}
      transition={opening
        ? { duration: 0.9, times: [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1], ease: 'easeInOut' }
        : { duration: 0.5 }}
      whileHover={reduceMotion || opening ? undefined : { y: -8, scale: 1.035 }}
      whileTap={reduceMotion || opening ? undefined : { scale: 0.94 }}
      onAnimationComplete={() => { if (opening) onOpen() }}
    >
      <span className="gift-halo" />
      <span className="gift-rays" aria-hidden="true" />
      <span className="gift-flash" aria-hidden="true" />
      {opening && sparkles.map((sparkle) => (
        <span
          key={sparkle.id}
          className="gift-spark"
          aria-hidden="true"
          style={{
            '--tx': `${sparkle.x}px`,
            '--ty': `${sparkle.y}px`,
            '--size': `${sparkle.size}px`,
            '--color': sparkle.color,
            '--delay': `${sparkle.delay}s`,
          } as React.CSSProperties}
        />
      ))}
      <span className="gift-box" aria-hidden="true">
        <motion.span
          className="gift-lid"
          animate={opening ? { y: -150, x: 34, rotate: 38, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
          transition={opening ? { delay: 0.42, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } : { duration: 0.2 }}
        />
        <span className="gift-band" />
        <motion.span
          className="gift-bow gift-bow-left"
          animate={opening ? { y: -170, x: -26, rotate: -22, opacity: 0 } : { y: 0, x: 0, rotate: 38, opacity: 1 }}
          transition={opening ? { delay: 0.42, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } : { duration: 0.2 }}
        />
        <motion.span
          className="gift-bow gift-bow-right"
          animate={opening ? { y: -170, x: 26, rotate: 98, scaleX: -1, opacity: 0 } : { y: 0, x: 0, rotate: 38, scaleX: -1, opacity: 1 }}
          transition={opening ? { delay: 0.42, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } : { duration: 0.2 }}
        />
        <motion.span
          className="gift-knot"
          animate={opening ? { y: -180, scale: 0, opacity: 0 } : { y: 0, scale: 1, opacity: 1 }}
          transition={opening ? { delay: 0.42, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } : { duration: 0.2 }}
        />
      </span>
      <span className="gift-prompt">Klik om je kerstkaart te openen <span aria-hidden="true">→</span></span>
    </motion.button>
  )
}

function ScrollHint() {
  const reduceMotion = useReducedMotion()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const form = document.querySelector('.reply-card')
    if (!form) return

    const update = () => {
      const rect = form.getBoundingClientRect()
      const formInView = rect.top < window.innerHeight * 0.85
      setVisible(window.scrollY < 80 && !formInView)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="scroll-hint"
          aria-hidden="true"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.4, delay: 0.6 }}
        >
          <span className="scroll-hint-text">Scroll voor een berichtje</span>
          <span className={`scroll-hint-arrow${reduceMotion ? '' : ' is-bobbing'}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ResponseForm() {
  const [formData, setFormData] = useState<FormData>({ name: '', reply: '', favouriteMemory: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (!formData.name.trim() || !formData.favouriteMemory.trim()) {
      setError('Vul je naam en favoriete herinnering in.')
      return
    }
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, name: formData.name.trim(), favouriteMemory: formData.favouriteMemory.trim() }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Versturen is niet gelukt. Probeer het opnieuw.')
      setSuccess(true)
      setFormData({ name: '', reply: '', favouriteMemory: '' })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Er ging iets mis. Probeer het later opnieuw.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.section className="reply-card" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7 }}>
      <div className="section-kicker">Een berichtje terug</div>
      <h2>Wat was jouw mooiste moment?</h2>
      <p className="form-intro">Ik hoor graag wat jou is bijgebleven van het afgelopen jaar.</p>
      {success ? <motion.div className="success-message" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><span className="success-mark" aria-hidden="true">✓</span><div><strong>Bedankt voor je bericht.</strong><p>Ik kijk ernaar uit om het te lezen.</p></div></motion.div> : (
        <form onSubmit={handleSubmit} className="reply-form">
          {error && <p className="form-error" role="alert">{error}</p>}
          <label>Naam <span aria-hidden="true">*</span><input value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} placeholder="Je naam" maxLength={100} autoComplete="name" required /></label>
          <label>Bericht <span className="optional">(optioneel)</span><textarea value={formData.reply} onChange={(event) => setFormData({ ...formData, reply: event.target.value })} placeholder="Een wens voor het nieuwe jaar…" maxLength={500} rows={3} /></label>
          <label>Favoriete herinnering <span aria-hidden="true">*</span><textarea value={formData.favouriteMemory} onChange={(event) => setFormData({ ...formData, favouriteMemory: event.target.value })} placeholder="Een moment dat je graag wilt bewaren…" maxLength={500} rows={3} required /></label>
          <button className="submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Bezig met versturen…' : 'Verstuur je bericht'}<span aria-hidden="true">→</span></button>
        </form>
      )}
    </motion.section>
  )
}

function App() {
  const [opened, setOpened] = useState(false)
  return (
    <div className="site-shell">
      <Snowfall />
      <div className="ambient ambient-one" aria-hidden="true" /><div className="ambient ambient-two" aria-hidden="true" /><div className="ambient ambient-three" aria-hidden="true" />
      <main id="top">
        <AnimatePresence mode="wait" initial={false}>
          {!opened ? <motion.section key="cover" className="cover" exit={{ opacity: 0, scale: 1.06 }} transition={{ duration: 0.45, ease: 'easeIn' }}>
            <h1>Een beetje <em>kerstmagie</em><br />voor jou.</h1>
            <p className="cover-copy">Er staat iets voor je klaar.</p>
            <Gift onOpen={() => setOpened(true)} />
          </motion.section> : <motion.div key="message" className="opened-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <motion.section className="greeting" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }}>
              <div className="portrait-frame">
                <picture>
                  <source type="image/webp" srcSet={portraitImageWebp} />
                  <img
                    src={portraitImage}
                    alt="Kerstman in rood pak, met Merry Christmas-groet"
                    width={1691}
                    height={2638}
                    decoding="async"
                    fetchPriority="high"
                  />
                </picture>
              </div>
              <div className="greeting-copy-block">
                <div className="eyebrow"><span /> Fijne feestdagen <span /></div>
                <h1>{title}</h1>
                <p className="greeting-copy">{message}</p>
                <p className="signature">{signature}</p>
                <div className="ornament-divider" aria-hidden="true"><span /><i /><span /></div>
              </div>
            </motion.section>
            <ScrollHint />
            <ResponseForm />
          </motion.div>}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}

export default App
