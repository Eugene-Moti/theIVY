'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight, Sparkles } from 'lucide-react'
import { getProject } from '@/data/projects'
import { CHRISTMAS_MODE } from '@/lib/seasonal'

const ivyPark = getProject('ivy-park')!
const blossomIvy = getProject('blossom-ivy')!
const luckinnIvy = getProject('luckinn-ivy')!

const SLIDES = [
  {
    eyebrow: 'Christmas Offer',
    heading: 'KES 1,000,000 Off Any Unit',
    body: 'Take KES 1,000,000 off the price of any unit at Ivy Park Residence this Christmas. Cash payment only — offer ends 25th December 2026.',
    image: ivyPark.heroImage,
    ctaLabel: 'View Ivy Park Residence',
    ctaHref: '/ivy-park',
  },
  {
    eyebrow: 'Rentals Opening Soon',
    heading: `Rent at ${blossomIvy.name}`,
    body: `${blossomIvy.name} is nearing completion. Register your interest and we'll reach out the moment a unit is ready to rent.`,
    image: blossomIvy.heroImage,
    ctaLabel: 'Join the Waitlist',
    ctaHref: `/rent?interest=${encodeURIComponent(blossomIvy.name)}`,
  },
  {
    eyebrow: 'Rentals Opening Soon',
    heading: `Rent at ${luckinnIvy.name}`,
    body: `${luckinnIvy.name} is nearing completion. Register your interest and we'll reach out the moment a unit is ready to rent.`,
    image: luckinnIvy.heroImage,
    ctaLabel: 'Join the Waitlist',
    ctaHref: `/rent?interest=${encodeURIComponent(luckinnIvy.name)}`,
  },
]

// Stored per browser, not per server — shown once per visit, rotating to the
// next slide on the next visit so repeat visitors see all three in turn
// instead of just the first one forever.
const SESSION_KEY = 'ivy-seasonal-popup-shown'
const ROTATION_KEY = 'ivy-seasonal-popup-idx'
const SHOW_DELAY_MS = 7000

export default function SeasonalPopup() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    if (!CHRISTMAS_MODE) return
    if (pathname?.startsWith('/admin')) return

    let alreadyShown = false
    try {
      alreadyShown = sessionStorage.getItem(SESSION_KEY) === '1'
    } catch { /* storage unavailable — fall through and show anyway */ }
    if (alreadyShown) return

    const timer = setTimeout(() => {
      let idx = 0
      try {
        idx = Number(localStorage.getItem(ROTATION_KEY) || '0') % SLIDES.length
        localStorage.setItem(ROTATION_KEY, String((idx + 1) % SLIDES.length))
        sessionStorage.setItem(SESSION_KEY, '1')
      } catch { /* storage unavailable — still show, just won't rotate/remember */ }
      setSlide(idx)
      setOpen(true)
    }, SHOW_DELAY_MS)

    return () => clearTimeout(timer)
    // Intentionally only re-arms if the route changes away from /admin —
    // not on every pathname change, to avoid re-triggering mid-visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!CHRISTMAS_MODE) return null

  const s = SLIDES[slide]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[80] bg-dark/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md relative shadow-2xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 text-white/80 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>

            <div className="relative h-40 bg-dark">
              <Image src={s.image} alt="" fill className="object-cover opacity-80" sizes="480px" />
              <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/20 to-transparent" />
              <p className="absolute bottom-4 left-6 right-6 text-gold text-[10px] font-sans font-semibold tracking-[0.25em] uppercase flex items-center gap-1.5">
                <Sparkles size={11} /> {s.eyebrow}
              </p>
            </div>

            <div className="px-7 py-7">
              <h2 className="font-serif text-2xl text-dark font-light mb-3" style={{ letterSpacing: '0.01em' }}>
                {s.heading}
              </h2>
              <p className="text-dark/60 text-[13px] font-sans font-light leading-relaxed mb-7">
                {s.body}
              </p>
              <Link
                href={s.ctaHref}
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-2 bg-dark text-white px-7 py-3.5 text-[11px] font-sans font-semibold tracking-[0.18em] uppercase hover:bg-gold-dark transition-colors duration-300"
              >
                {s.ctaLabel} <ArrowRight size={13} />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
