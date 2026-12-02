'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight, Sparkles } from 'lucide-react'
import { getProject } from '@/data/projects'
import { CHRISTMAS_MODE } from '@/lib/seasonal'

const blossomIvy = getProject('blossom-ivy')!
const luckinnIvy = getProject('luckinn-ivy')!

const SLIDES = [
  {
    eyebrow: 'Christmas Offer',
    heading: 'KES 1,000,000 Off Any Unit',
    body: 'Take KES 1,000,000 off the price of any unit at Ivy Park Residence this Christmas. Cash payment only — offer ends 25th December 2026.',
    image: encodeURI('/IVY PARK RESIDENCE Assests/AMENITIES/ROOFTOP/251027_FINAL_Second Floor_View 3_BBQ_IVY PARK.jpg'),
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

// All 3 slides cycle through in a single visit: the first appears after
// SHOW_DELAY_MS, each stays up for AUTO_CLOSE_MS if not dismissed sooner,
// then CYCLE_GAP_MS later the next one appears — until all 3 have shown,
// then it stops for the rest of the visit (root layout persists across
// route changes in the app router, so this keeps counting across page
// navigations rather than restarting on each one).
const SHOW_DELAY_MS = 7000
const AUTO_CLOSE_MS = 10000
const CYCLE_GAP_MS = 18000

export default function SeasonalPopup() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [slide, setSlide] = useState(0)
  const nextIdxRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  const scheduleNext = useCallback((delay: number) => {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const idx = nextIdxRef.current
      if (idx >= SLIDES.length) return
      nextIdxRef.current = idx + 1
      setSlide(idx)
      setOpen(true)
    }, delay)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    if (nextIdxRef.current < SLIDES.length) scheduleNext(CYCLE_GAP_MS)
  }, [scheduleNext])

  useEffect(() => {
    if (!CHRISTMAS_MODE || pathname?.startsWith('/admin')) return
    scheduleNext(SHOW_DELAY_MS)
    return () => clearTimeout(timerRef.current)
    // Runs once on mount only — this component lives in the root layout and
    // isn't remounted by client-side route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    const autoClose = setTimeout(close, AUTO_CLOSE_MS)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(autoClose)
    }
  }, [open, close])

  if (!CHRISTMAS_MODE) return null

  const s = SLIDES[slide]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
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
              onClick={close}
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
                onClick={close}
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
