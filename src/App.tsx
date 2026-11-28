import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarBlank,
  Car,
  Check,
  Gauge,
  Lightning,
  Palette,
  Speedometer,
  Timer,
  Trash,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type ModelId = 'gt-coupe' | 'spyder' | 's-gt'

interface CarModel {
  id: ModelId
  name: string
  bodyKey: 'bodyCoupe' | 'bodyRoadster' | 'bodyGt'
  tagline: string
  price: number
  hp: number
  accel: number
  top: number
  engine: string
  bodyStyle: 'coupe' | 'roadster' | 'gt'
}

const MODELS: CarModel[] = [
  { id: 'gt-coupe', name: 'Veloce GT Coupe', bodyKey: 'bodyCoupe', tagline: 'The everyday supercar', price: 189000, hp: 640, accel: 3.1, top: 330, engine: '4.0L V8 Twin-Turbo', bodyStyle: 'coupe' },
  { id: 'spyder', name: 'Veloce Spyder', bodyKey: 'bodyRoadster', tagline: 'Open-air adrenaline', price: 219000, hp: 690, accel: 2.9, top: 325, engine: '4.0L V8 Twin-Turbo', bodyStyle: 'roadster' },
  { id: 's-gt', name: 'Veloce S GT', bodyKey: 'bodyGt', tagline: 'The flagship grand tourer', price: 289000, hp: 780, accel: 2.7, top: 350, engine: '5.2L V10', bodyStyle: 'gt' },
]

interface Paint {
  id: string
  nameKey: string
  hex: string
  dark: string
  delta: number
}

const PAINTS: Paint[] = [
  { id: 'pearl', nameKey: 'paint.pearlWhite', hex: '#f2f3f5', dark: '#c9ccd2', delta: 0 },
  { id: 'rosso', nameKey: 'paint.rossoRed', hex: '#e10600', dark: '#8f0400', delta: 4500 },
  { id: 'silver', nameKey: 'paint.silver', hex: '#b9bec7', dark: '#7d838e', delta: 2500 },
  { id: 'blue', nameKey: 'paint.racingBlue', hex: '#1d4ed8', dark: '#122f7d', delta: 3500 },
  { id: 'black', nameKey: 'paint.midnightBlack', hex: '#17181c', dark: '#000000', delta: 3000 },
]

interface OptionDef {
  id: string
  nameKey: string
  descKey: string
  price: number
}

const OPTIONS: OptionDef[] = [
  { id: 'wheels', nameKey: 'config.wheels', descKey: 'config.wheelsDesc', price: 6800 },
  { id: 'interior', nameKey: 'config.interior', descKey: 'config.interiorDesc', price: 9400 },
  { id: 'aero', nameKey: 'config.aero', descKey: 'config.aeroDesc', price: 12500 },
  { id: 'exhaust', nameKey: 'config.exhaust', descKey: 'config.exhaustDesc', price: 5200 },
  { id: 'sound', nameKey: 'config.sound', descKey: 'config.soundDesc', price: 3900 },
]

interface Booking {
  ref: string
  name: string
  email: string
  phone: string
  modelId: ModelId
  date: string
  slot: string
  createdAt: string
}

const BOOKINGS_KEY = 'sports-car-showroom-bookings'
const STATE_KEY = 'sports-car-showroom-state'

function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY)
    return raw ? (JSON.parse(raw) as Booking[]) : []
  } catch {
    return []
  }
}

function fmt(n: number, lang: Lang): string {
  return '$' + n.toLocaleString(lang === 'ar' ? 'en-US' : 'en-US')
}

/** Sleek sports-car side profile, drawn as inline SVG. Body colour follows the paint picker. */
function CarSvg({ body, dark, style }: { body: string; dark: string; style: 'coupe' | 'roadster' | 'gt' }) {
  const long = style === 'gt'
  const roof = style === 'roadster' ? null : (
    <path
      d={style === 'gt'
        ? 'M 300 96 Q 380 62 470 66 L 540 92 Q 560 98 560 104 L 300 104 Z'
        : 'M 310 98 Q 390 64 465 68 L 525 94 Q 545 100 545 106 L 310 106 Z'}
      fill="#0b0d12"
      opacity="0.85"
    />
  )
  return (
    <svg viewBox="0 0 820 260" className="w-full max-w-3xl" role="img" aria-label="Veloce sports car">
      <defs>
        <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={body} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e10600" stopOpacity="0" />
          <stop offset="50%" stopColor="#e10600" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#e10600" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="410" cy="120" rx="360" ry="95" fill="url(#glow)" />
      {/* reflective floor */}
      <ellipse cx="410" cy="232" rx="330" ry="14" fill="#000" opacity="0.6" />
      <rect x="90" y="230" width="640" height="3" fill="url(#floorGrad)" />
      {/* body */}
      <path
        d={long
          ? 'M 78 196 Q 70 168 120 158 L 210 142 Q 270 96 380 88 Q 500 82 580 108 L 690 138 Q 752 148 756 176 Q 758 196 730 198 L 700 200 L 640 200 Q 636 168 600 164 Q 564 168 560 200 L 300 200 Q 296 168 260 164 Q 224 168 220 200 L 120 200 Q 84 200 78 196 Z'
          : 'M 84 196 Q 76 170 122 160 L 205 146 Q 265 100 370 92 Q 480 86 555 110 L 665 138 Q 730 148 734 174 Q 736 196 710 198 L 668 200 L 612 200 Q 608 170 574 166 Q 540 170 536 200 L 296 200 Q 292 170 258 166 Q 224 170 220 200 L 122 200 Q 90 200 84 196 Z'}
        fill="url(#bodyGrad)"
        stroke="#ffffff"
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      {roof}
      {/* side window line */}
      <path d="M 330 108 L 520 108" stroke="#e10600" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      {/* headlight + taillight */}
      <path d="M 700 158 L 736 166 L 730 176 L 696 170 Z" fill="#fef08a" />
      <path d="M 84 168 L 108 164 L 108 176 L 88 178 Z" fill="#e10600" />
      {/* door line + handle */}
      <path d="M 400 118 L 396 196" stroke="#000" strokeOpacity="0.25" strokeWidth="2" />
      <rect x="430" y="132" width="34" height="6" rx="3" fill="#000" opacity="0.35" />
      {/* spoiler for GT */}
      {style === 'gt' && (
        <g>
          <rect x="86" y="128" width="10" height="34" fill="#111" />
          <rect x="70" y="122" width="86" height="10" rx="5" fill="#111" />
        </g>
      )}
      {/* wheels */}
      {[
        { cx: 258, label: 'front' },
        { cx: 574, label: 'rear' },
      ].map((w) => (
        <g key={w.label}>
          <circle cx={w.cx} cy="200" r="36" fill="#0a0a0c" stroke="#3f3f46" strokeWidth="3" />
          <circle cx={w.cx} cy="200" r="20" fill="none" stroke="#d4d4d8" strokeWidth="3" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line
              key={a}
              x1={w.cx}
              y1={200}
              x2={w.cx + 18 * Math.cos((a * Math.PI) / 180)}
              y2={200 + 18 * Math.sin((a * Math.PI) / 180)}
              stroke="#d4d4d8"
              strokeWidth="3"
            />
          ))}
          <circle cx={w.cx} cy="200" r="6" fill="#e10600" />
        </g>
      ))}
      {/* red brake caliper hint */}
      <circle cx="258" cy="200" r="26" fill="none" stroke="#e10600" strokeWidth="3" strokeDasharray="20 140" />
    </svg>
  )
}

function useCountUp(target: number, active: boolean, duration = 1400): number {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!active) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(target * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, active, duration])
  return value
}

function StatCard({ label, value, decimals, unit, active, icon }: { label: string; value: number; decimals: number; unit: string; active: boolean; icon: React.ReactNode }) {
  const v = useCountUp(value, active)
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 text-center">
      <div className="mb-3 flex justify-center text-red-500">{icon}</div>
      <div className="text-4xl font-extrabold tracking-tight text-white">
        {v.toFixed(decimals)}
        <span className="ml-1 text-lg font-semibold text-zinc-400">{unit}</span>
      </div>
      <div className="mt-1 text-sm text-zinc-400">{label}</div>
    </div>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [modelId, setModelId] = useState<ModelId>('gt-coupe')
  const [paintId, setPaintId] = useState('pearl')
  const [selectedOptions, setSelectedOptions] = useState<string[]>(['wheels'])
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings())
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', slot: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState<Booking | null>(null)
  const [cancelMsg, setCancelMsg] = useState('')
  const [statsActive, setStatsActive] = useState(false)
  const statsRef = useRef<HTMLDivElement>(null)

  const model = MODELS.find((m) => m.id === modelId) ?? MODELS[0]
  const paint = PAINTS.find((p) => p.id === paintId) ?? PAINTS[0]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('sports-car-showroom-lang', lang)
    } catch { /* ignore */ }
  }, [lang])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STATE_KEY)
      if (raw) {
        const s = JSON.parse(raw) as { modelId?: ModelId; paintId?: string; options?: string[] }
        if (s.modelId && MODELS.some((m) => m.id === s.modelId)) setModelId(s.modelId)
        if (s.paintId && PAINTS.some((p) => p.id === s.paintId)) setPaintId(s.paintId)
        if (s.options) setSelectedOptions(s.options)
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify({ modelId, paintId, options: selectedOptions }))
    } catch { /* ignore */ }
  }, [modelId, paintId, selectedOptions])

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
    } catch { /* ignore */ }
  }, [bookings])

  useEffect(() => {
    const el = statsRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStatsActive(true)
          obs.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const optionsTotal = useMemo(
    () => selectedOptions.reduce((sum, id) => sum + (OPTIONS.find((o) => o.id === id)?.price ?? 0), 0),
    [selectedOptions],
  )
  const grandTotal = model.price + paint.delta + optionsTotal
  const today = new Date().toISOString().slice(0, 10)

  const toggleOption = (id: string) =>
    setSelectedOptions((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const submitBooking = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = t('booking.nameError')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = t('booking.emailError')
    if (form.phone.replace(/\D/g, '').length < 8) errs.phone = t('booking.phoneError')
    if (!form.date) errs.date = t('booking.dateError')
    else if (form.date <= today) errs.date = t('booking.datePastError')
    if (!form.slot) errs.slot = t('booking.timeError')
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    const ref = 'VEL-' + Math.random().toString(36).slice(2, 8).toUpperCase()
    const booking: Booking = {
      ref,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      modelId,
      date: form.date,
      slot: form.slot,
      createdAt: new Date().toISOString(),
    }
    setBookings((prev) => [booking, ...prev])
    setSuccess(booking)
    setForm({ name: '', email: '', phone: '', date: '', slot: '' })
  }

  const cancelBooking = (ref: string) => {
    setBookings((prev) => prev.filter((b) => b.ref !== ref))
    setCancelMsg(t('booking.cancelled'))
    window.setTimeout(() => setCancelMsg(''), 4000)
  }

  const inputCls =
    'w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/30'

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-200">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#0a0a0c]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white">
              <Car size={22} weight="fill" />
            </span>
            <span className="text-lg font-extrabold tracking-[0.2em] text-white">
              VELOCE <span className="text-red-500">{t('nav.tagline')}</span>
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a href="#models" className="hover:text-white">{t('nav.models')}</a>
            <a href="#performance" className="hover:text-white">{t('nav.performance')}</a>
            <a href="#configure" className="hover:text-white">{t('nav.configure')}</a>
            <a href="#test-drive" className="hover:text-white">{t('nav.testDrive')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] uppercase tracking-wide text-zinc-400">
              {t('common.demo')}
            </span>
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border border-zinc-700 px-3 py-1.5 text-sm font-semibold text-white hover:border-red-500"
            >
              {t('common.language')}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(225,6,0,0.14),transparent_60%)]" />
          <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-14 text-center md:pt-20">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500">{model.name}</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight text-white md:text-6xl">
              {t('hero.title')}
              <span className="block text-red-500">{t('hero.titleAccent')}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-zinc-400">{t('hero.sub')}</p>
            <div className="mt-6">
              <CarSvg body={paint.hex} dark={paint.dark} style={model.bodyStyle} />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm">
              <span><strong className="text-white">{model.hp}</strong> {t('models.hp')}</span>
              <span><strong className="text-white">{model.accel.toFixed(1)}s</strong> 0–100 km/h</span>
              <span><strong className="text-white">{model.top}</strong> km/h</span>
              <span className="text-zinc-400">{t('hero.from')} <strong className="text-white">{fmt(model.price, lang)}</strong></span>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href="#models" className="rounded-full bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-500">
                {t('hero.ctaModels')}
              </a>
              <a href="#test-drive" className="rounded-full border border-zinc-600 px-6 py-3 font-bold text-white hover:border-red-500">
                {t('hero.ctaTestDrive')}
              </a>
            </div>

            {/* Paint picker */}
            <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              <div className="flex items-center justify-center gap-2 font-bold text-white">
                <Palette size={20} className="text-red-500" /> {t('paint.title')}
              </div>
              <p className="mt-1 text-sm text-zinc-400">{t('paint.sub')}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {PAINTS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPaintId(p.id)}
                    aria-pressed={paintId === p.id}
                    className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold ${
                      paintId === p.id ? 'border-red-500 bg-red-500/10 text-white' : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full border border-white/40" style={{ backgroundColor: p.hex }} />
                    {t(p.nameKey)}
                    {p.delta > 0 && <span className="text-xs text-zinc-400">+{fmt(p.delta, lang)}</span>}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-zinc-400">
                {t(paint.nameKey)}
                {paint.delta > 0 ? ` — +${fmt(paint.delta, lang)}` : ''}
              </p>
            </div>
          </div>
        </section>

        {/* Lineup */}
        <section id="models" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
          <h2 className="text-3xl font-extrabold text-white">{t('models.title')}</h2>
          <p className="mt-2 text-zinc-400">{t('models.sub')}</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {MODELS.map((m) => (
              <article
                key={m.id}
                className={`rounded-2xl border p-6 transition ${
                  m.id === modelId ? 'border-red-500 bg-zinc-900 shadow-[0_0_40px_rgba(225,6,0,0.15)]' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-start justify-between">
                  <Car size={28} className={m.id === modelId ? 'text-red-500' : 'text-zinc-500'} />
                  <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-300">{t(m.bodyKey)}</span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-white">{m.name}</h3>
                <p className="text-sm text-zinc-400">{m.tagline}</p>
                <p className="mt-4 text-2xl font-extrabold text-white">{fmt(m.price, lang)}</p>
                <dl className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between"><dt className="text-zinc-400">{t('models.hp')}</dt><dd className="font-semibold text-white">{m.hp}</dd></div>
                  <div className="flex justify-between"><dt className="text-zinc-400">0–100 km/h</dt><dd className="font-semibold text-white">{m.accel.toFixed(1)}s</dd></div>
                  <div className="flex justify-between"><dt className="text-zinc-400">{t('models.top')}</dt><dd className="font-semibold text-white">{m.top} km/h</dd></div>
                  <div className="flex justify-between"><dt className="text-zinc-400">{t('models.engine')}</dt><dd className="font-semibold text-white">{m.engine}</dd></div>
                </dl>
                <button
                  onClick={() => setModelId(m.id)}
                  className={`mt-6 w-full rounded-full py-2.5 font-bold ${
                    m.id === modelId ? 'bg-red-600 text-white' : 'border border-zinc-600 text-white hover:border-red-500'
                  }`}
                >
                  {m.id === modelId ? (
                    <span className="inline-flex items-center gap-1"><Check size={18} /> {t('models.selected')}</span>
                  ) : t('models.select')}
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Performance count-up */}
        <section id="performance" ref={statsRef} className="scroll-mt-20 border-y border-zinc-800 bg-zinc-950/60">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="text-3xl font-extrabold text-white">{t('perf.title')}</h2>
            <p className="mt-2 text-zinc-400">{t('perf.sub')} — {model.name}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <StatCard label={t('perf.hpLabel')} value={model.hp} decimals={0} unit={t('perf.hpUnit')} active={statsActive} icon={<Lightning size={28} />} />
              <StatCard label={t('perf.accelLabel')} value={model.accel} decimals={1} unit={t('perf.accelUnit')} active={statsActive} icon={<Timer size={28} />} />
              <StatCard label={t('perf.topLabel')} value={model.top} decimals={0} unit={t('perf.topUnit')} active={statsActive} icon={<Speedometer size={28} />} />
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-zinc-400">
              <Gauge size={18} className="text-red-500" /> {t('perf.engineLabel')}: <strong className="text-white">{model.engine}</strong>
            </p>
          </div>
        </section>

        {/* Configurator */}
        <section id="configure" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
          <h2 className="text-3xl font-extrabold text-white">{t('config.title')}</h2>
          <p className="mt-2 text-zinc-400">{t('config.sub')}</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-3">
              {OPTIONS.map((o) => {
                const on = selectedOptions.includes(o.id)
                return (
                  <button
                    key={o.id}
                    onClick={() => toggleOption(o.id)}
                    aria-pressed={on}
                    className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-5 text-start ${
                      on ? 'border-red-500 bg-red-500/5' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-600'
                    }`}
                  >
                    <span>
                      <span className="block font-bold text-white">{t(o.nameKey)}</span>
                      <span className="block text-sm text-zinc-400">{t(o.descKey)}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="font-bold text-white">+{fmt(o.price, lang)}</span>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${on ? 'border-red-500 bg-red-600 text-white' : 'border-zinc-600 text-transparent'}`}>
                        <Check size={14} weight="bold" />
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <aside className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 lg:col-span-2">
              <h3 className="text-lg font-bold text-white">{t('config.summary')}</h3>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-zinc-400">{t('config.selectedModel')}</dt><dd className="font-semibold text-white">{model.name}</dd></div>
                <div className="flex justify-between"><dt className="text-zinc-400">{t('config.paint')}</dt><dd className="font-semibold text-white">{t(paint.nameKey)}</dd></div>
                <div className="flex justify-between"><dt className="text-zinc-400">{t('config.base')}</dt><dd className="font-semibold text-white">{fmt(model.price, lang)}</dd></div>
                <div className="flex justify-between"><dt className="text-zinc-400">{t('paint.title')}</dt><dd className="font-semibold text-white">{paint.delta > 0 ? `+${fmt(paint.delta, lang)}` : '—'}</dd></div>
                <div className="flex justify-between"><dt className="text-zinc-400">{t('config.options')} ({selectedOptions.length})</dt><dd className="font-semibold text-white">+{fmt(optionsTotal, lang)}</dd></div>
              </dl>
              <div className="mt-5 border-t border-zinc-800 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-zinc-400">{t('config.grandTotal')}</span>
                  <span className="text-3xl font-extrabold text-red-500">{fmt(grandTotal, lang)}</span>
                </div>
                <a href="#test-drive" className="mt-5 block rounded-full bg-red-600 py-3 text-center font-bold text-white hover:bg-red-500">
                  {t('hero.ctaTestDrive')}
                </a>
              </div>
            </aside>
          </div>
        </section>

        {/* Booking */}
        <section id="test-drive" className="border-t border-zinc-800 bg-zinc-950/60">
          <div className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
            <h2 className="flex items-center gap-2 text-3xl font-extrabold text-white">
              <CalendarBlank size={28} className="text-red-500" /> {t('booking.title')}
            </h2>
            <p className="mt-2 max-w-2xl text-zinc-400">{t('booking.sub')}</p>

            {success && (
              <div className="mt-6 flex items-start justify-between gap-4 rounded-2xl border border-green-500/50 bg-green-500/10 p-5">
                <div>
                  <p className="font-bold text-green-400">{t('booking.successTitle')}</p>
                  <p className="mt-1 text-sm text-zinc-300">{t('booking.successBody')}</p>
                  <p className="mt-2 text-sm">
                    {t('booking.ref')}: <strong className="text-white">{success.ref}</strong> — {success.name} ·{' '}
                    {(MODELS.find((m) => m.id === success.modelId)?.name ?? '')} · {success.date} · {t(`booking.${success.slot}` as never) || success.slot}
                  </p>
                </div>
                <button onClick={() => setSuccess(null)} aria-label={t('common.close')} className="text-zinc-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
            )}

            <form onSubmit={submitBooking} noValidate className="mt-8 grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 md:grid-cols-2">
              <div>
                <label htmlFor="bk-name" className="mb-1 block text-sm font-semibold text-white">{t('booking.name')}</label>
                <input id="bk-name" className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="bk-email" className="mb-1 block text-sm font-semibold text-white">{t('booking.email')}</label>
                <input id="bk-email" type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="bk-phone" className="mb-1 block text-sm font-semibold text-white">{t('booking.phone')}</label>
                <input id="bk-phone" type="tel" className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                {errors.phone && <p className="mt-1 text-sm text-red-400">{errors.phone}</p>}
              </div>
              <div>
                <label htmlFor="bk-model" className="mb-1 block text-sm font-semibold text-white">{t('booking.model')}</label>
                <select
                  id="bk-model"
                  className={inputCls}
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value as ModelId)}
                >
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id} className="bg-zinc-900">{m.name} — {fmt(m.price, lang)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bk-date" className="mb-1 block text-sm font-semibold text-white">{t('booking.date')}</label>
                <input id="bk-date" type="date" min={today} className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                {errors.date && <p className="mt-1 text-sm text-red-400">{errors.date}</p>}
              </div>
              <div>
                <label htmlFor="bk-slot" className="mb-1 block text-sm font-semibold text-white">{t('booking.time')}</label>
                <select id="bk-slot" className={inputCls} value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })}>
                  <option value="" className="bg-zinc-900">—</option>
                  <option value="slotMorning" className="bg-zinc-900">{t('booking.slotMorning')}</option>
                  <option value="slotAfternoon" className="bg-zinc-900">{t('booking.slotAfternoon')}</option>
                  <option value="slotEvening" className="bg-zinc-900">{t('booking.slotEvening')}</option>
                </select>
                {errors.slot && <p className="mt-1 text-sm text-red-400">{errors.slot}</p>}
              </div>
              <div className="md:col-span-2">
                <button type="submit" className="w-full rounded-full bg-red-600 py-3 font-bold text-white hover:bg-red-500 md:w-auto md:px-10">
                  {t('booking.submit')}
                </button>
              </div>
            </form>

            {/* My test drives */}
            <div id="my-drives" className="mt-10">
              <h3 className="text-xl font-bold text-white">{t('booking.myDrives')}</h3>
              {cancelMsg && <p className="mt-2 text-sm text-green-400">{cancelMsg}</p>}
              {bookings.length === 0 ? (
                <p className="mt-3 text-zinc-400">{t('booking.noDrives')}</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {bookings.map((b) => (
                    <li key={b.ref} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
                      <div>
                        <p className="font-bold text-white">
                          {(MODELS.find((m) => m.id === b.modelId)?.name ?? b.modelId)} — {b.date}
                        </p>
                        <p className="text-sm text-zinc-400">
                          {b.name} · {t(`booking.${b.slot}` as never) || b.slot} · {t('booking.ref')}: {b.ref}
                        </p>
                      </div>
                      <button
                        onClick={() => cancelBooking(b.ref)}
                        className="flex items-center gap-1 rounded-full border border-zinc-600 px-4 py-2 text-sm font-semibold text-white hover:border-red-500 hover:text-red-400"
                      >
                        <Trash size={16} /> {t('booking.cancel')}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 py-8 text-center text-sm text-zinc-500">
          <p className="font-bold tracking-[0.2em] text-white">VELOCE <span className="text-red-500">{t('nav.tagline')}</span></p>
          <p className="mt-2">{t('footer.demo')}</p>
          <p className="mt-1">{t('footer.rights')}</p>
        </div>
      </footer>
    </div>
  )
}
