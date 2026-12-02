'use client'

import { useState, useCallback, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, ArrowUpRight, MapPin, Download, Phone, Check,
  ChevronLeft, ChevronRight, X, MessageCircle, ExternalLink, ZoomIn, Lock,
} from 'lucide-react'
import { ProjectData, ProjectUnit, FloorPlan, getOtherProjects } from '@/data/projects'
import BrochureModal from '@/components/shared/BrochureModal'
import LeadForm from '@/components/shared/LeadForm'
import AmenityShowcase from '@/components/project/AmenityShowcase'
import FloatingReserveBar from '@/components/project/FloatingReserveBar'
import { trackConversion } from '@/lib/analytics'
import { approxUsd, kesStringToNumber } from '@/lib/currency'

const PHONE_RAW = '+254118266666'
const PHONE_PRETTY = '+254 118 266 666'
const PHONE2_RAW = '+254715266666'
const PHONE2_PRETTY = '+254 715 266 666'

const fade = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
}

const btnPrimary =
  'inline-flex items-center gap-2 bg-dark text-white px-7 py-3.5 text-[11px] font-sans font-semibold tracking-[0.18em] uppercase hover:bg-gold-dark transition-colors duration-300'
const btnGold =
  'inline-flex items-center gap-2 bg-gold-dark text-white px-7 py-3.5 text-[11px] font-sans font-semibold tracking-[0.18em] uppercase hover:bg-dark transition-colors duration-300'
const btnGhost =
  'inline-flex items-center gap-2 border border-dark/25 text-dark px-7 py-3.5 text-[11px] font-sans font-semibold tracking-[0.18em] uppercase hover:bg-dark hover:text-white transition-all duration-300'
const btnGhostLight =
  'inline-flex items-center gap-2 border border-white/35 text-white px-7 py-3.5 text-[11px] font-sans font-semibold tracking-[0.18em] uppercase hover:bg-white hover:text-dark transition-all duration-300'

function waLink(project: string, unit?: string) {
  const msg = `Hello, I'm interested in ${unit ? `the ${unit} at ` : ''}${project}. Could you share more details?`
  return `https://wa.me/254118266666?text=${encodeURIComponent(msg)}`
}

function waLink2(project: string, unit?: string) {
  const msg = `Hello, I'm interested in ${unit ? `the ${unit} at ` : ''}${project}. Could you share more details?`
  return `https://wa.me/254715266666?text=${encodeURIComponent(msg)}`
}

function priceFrom(units: ProjectUnit[]): { label: string; usd: string } | null {
  const nums = units
    .map((u) => Number(String(u.price).replace(/[^0-9]/g, '')))
    .filter((n) => n > 100000)
  if (!nums.length) return null
  const min = Math.min(...nums)
  return { label: `From KES ${min.toLocaleString('en-KE')}`, usd: approxUsd(min) }
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`text-[10px] font-sans font-semibold tracking-[0.32em] uppercase ${light ? 'text-gold-light' : 'text-gold'}`}>
      {children}
    </p>
  )
}

function Heading({
  children,
  light = false,
  className = '',
}: {
  children: React.ReactNode
  light?: boolean
  className?: string
}) {
  return (
    <h2
      className={`font-serif font-light leading-[1.08] ${light ? 'text-white' : 'text-dark'} ${className}`}
      style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)', letterSpacing: '0.006em' }}
    >
      {children}
    </h2>
  )
}

type LBImg = { src: string; label: string }

export default function ProjectTemplate({ data }: { data: ProjectData }) {
  const [brochureOpen, setBrochureOpen] = useState(false)
  const [lb, setLb] = useState<{ imgs: LBImg[]; i: number } | null>(null)
  const [planTab, setPlanTab] = useState(0)
  const [narrow, setNarrow] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [plansUnlocked, setPlansUnlocked] = useState(false)
  const [callbackSent, setCallbackSent] = useState(false)

  // Floor plans stay gated behind a quick lead form — once submitted for
  // this project, remember it so a returning visitor isn't asked again.
  useEffect(() => {
    if (localStorage.getItem(`floorplans-unlocked-${data.slug}`) === '1') setPlansUnlocked(true)
  }, [data.slug])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)')
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReducedMotion(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Autoplay the hero video everywhere, including mobile — only
  // reduced-motion visitors get the static hero image instead.
  const showHeroVideo = Boolean(data.heroVideo) && !reducedMotion

  const others = getOtherProjects(data.slug)
  const from = priceFrom(data.availableUnits)
  const shortName = data.name.replace(/\s+Residence$/, '')
  const wa = waLink(data.name)
  const wa2 = waLink2(data.name)
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.locationFull)}`

  const planTabs: { label: string; plans: FloorPlan[] }[] = [
    ...(data.floorPlanOverview ? [{ label: 'Overview', plans: [data.floorPlanOverview] }] : []),
    ...(data.floorPlanGroups ?? []),
  ]
  const activePlans = planTabs[planTab]?.plans ?? []

  const facts = [
    { k: 'Location', v: data.locationFull },
    { k: 'Type', v: data.type },
    ...(data.floors > 0 ? [{ k: 'Floors', v: String(data.floors) }] : []),
    ...(data.totalUnits > 0 ? [{ k: 'Residences', v: data.totalUnits.toLocaleString() }] : []),
    { k: 'Completion', v: data.completion },
    { k: 'Parking', v: data.parking },
  ]

  const openLb = useCallback((imgs: LBImg[], i: number) => setLb({ imgs, i }), [])
  const closeLb = useCallback(() => setLb(null), [])
  const stepLb = useCallback(
    (dir: number) => setLb((s) => (s ? { ...s, i: (s.i + dir + s.imgs.length) % s.imgs.length } : s)),
    [],
  )

  useEffect(() => {
    if (!lb) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLb()
      if (e.key === 'ArrowRight') stepLb(1)
      if (e.key === 'ArrowLeft') stepLb(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [lb, closeLb, stepLb])

  return (
    <>
      {/* ─────────────── HERO ─────────────── */}
      <section className="relative min-h-[74vh] sm:min-h-[82vh] lg:min-h-[86vh] flex items-end bg-dark overflow-hidden">
        {showHeroVideo ? (
          <video
            key={data.heroVideo}
            autoPlay
            muted
            loop
            playsInline
            poster={data.heroImage}
            className="absolute inset-0 w-full h-full object-cover object-center"
          >
            <source src={data.heroVideo} type="video/mp4" />
          </video>
        ) : (
          <Image
            src={(narrow && data.heroImageMobile) || data.heroImage}
            alt={data.name}
            fill
            priority
            quality={88}
            sizes="100vw"
            className="object-cover object-[50%_32%] sm:object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark/90 via-dark/25 to-dark/45" />

        <div className="absolute top-24 right-6 lg:right-10 z-10 flex items-center gap-2 border border-white/25 bg-dark/40 backdrop-blur-md px-4 py-2">
          <span className="w-1.5 h-1.5 rounded-full bg-gold-light" />
          <span className="text-white text-[9px] font-sans font-semibold tracking-[0.22em]">{data.statusLabel}</span>
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-6 lg:px-10 pb-10 sm:pb-14 lg:pb-20 pt-28 sm:pt-32 lg:pt-36">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <Eyebrow light>{data.locationLabel}</Eyebrow>
            <h1
              className="font-serif text-white font-light mt-3 sm:mt-4 mb-4 sm:mb-5"
              style={{ fontSize: 'clamp(2.2rem, 6vw, 5.2rem)', letterSpacing: '0.012em', lineHeight: 1.02 }}
            >
              {data.name}
            </h1>
            <p className="text-white/70 font-sans font-light text-[13px] sm:text-base max-w-xl mb-7 sm:mb-9 leading-relaxed line-clamp-2 sm:line-clamp-none">
              {data.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a href="#residences" className={btnGold}>
                View Residences <ArrowRight size={13} />
              </a>
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackConversion('whatsapp', { project: data.name })}
                className={btnGhostLight}
              >
                <MessageCircle size={13} /> WhatsApp
              </a>
              <button type="button" onClick={() => setBrochureOpen(true)} className={btnGhostLight}>
                <Download size={13} /> Brochure
              </button>
              {from && (
                <span className="text-white/60 text-sm font-sans ml-1">
                  {from.label} <span className="text-white/35">({from.usd})</span>
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─────────────── QUICK FACTS + TRUST ─────────────── */}
      <section className="bg-dark border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-9">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-7 gap-x-4">
            {facts.map((f) => (
              <div key={f.k}>
                <p className="text-white/35 text-[9px] font-sans tracking-[0.22em] uppercase mb-1.5">{f.k}</p>
                <p className="text-white text-[13px] font-sans font-light leading-snug">{f.v}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-10 gap-y-2.5">
            {['The Ivy Group · Est. 2017', 'Sold direct — no agent commissions', '4 landmark developments across Nairobi'].map((t) => (
              <span key={t} className="flex items-center gap-2 text-white/50 text-[11px] font-sans tracking-wide">
                <Check size={12} className="text-gold flex-shrink-0" strokeWidth={2.5} />
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── SPECIAL OFFER ─────────────── */}
      {data.specialOffer && (
        <section className="bg-gold-dark">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4">
            <p className="text-white text-[12px] sm:text-sm font-sans font-semibold text-center tracking-wide">
              🎄 {data.specialOffer}
            </p>
          </div>
        </section>
      )}

      {/* ─────────────── OVERVIEW ─────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-10 lg:gap-16">
            {/* Sticky label column — stays in view while the narrative scrolls past */}
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow>Overview</Eyebrow>
              <Heading className="mt-3 mb-6">{shortName}</Heading>
              <p className="text-dark/50 text-[13.5px] font-sans font-light italic leading-relaxed border-l-2 border-gold pl-4 mb-8">
                {data.tagline}
              </p>
              <a
                href="#residences"
                className="inline-flex items-center gap-2 text-[10px] font-sans font-semibold tracking-[0.2em] uppercase text-dark hover:text-gold transition-colors"
              >
                View Residences <ArrowRight size={11} />
              </a>
            </div>

            {/* Flowing narrative — text stays a comfortable reading width,
                images run the full column so they read as large as the
                page allows rather than being boxed to the same measure. */}
            <div className="space-y-10">
              {data.descriptionBlocks ? (
                data.descriptionBlocks.map((block, i) => {
                  if (block.type === 'text')
                    return (
                      <motion.p
                        key={i}
                        {...fade}
                        className="max-w-2xl text-dark/65 font-sans font-light text-[15px] leading-[1.95]"
                      >
                        {block.content}
                      </motion.p>
                    )
                  if (block.type === 'image')
                    return (
                      <motion.figure key={i} {...fade}>
                        <div className="relative overflow-hidden bg-dark" style={{ aspectRatio: block.aspect || '16 / 9' }}>
                          <motion.div
                            initial={{ scale: 1.08 }}
                            whileInView={{ scale: 1 }}
                            viewport={{ once: true, margin: '-60px' }}
                            transition={{ duration: 2.4, ease: 'easeOut' }}
                            className="absolute inset-0"
                          >
                            <Image src={block.src!} alt={block.caption || ''} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 70vw" quality={86} />
                          </motion.div>
                        </div>
                        {block.caption && (
                          <figcaption className="mt-3 text-dark/40 text-[10px] font-sans tracking-[0.16em] uppercase">
                            {block.caption}
                          </figcaption>
                        )}
                      </motion.figure>
                    )
                  if (block.type === 'image-pair')
                    return (
                      // Staggered collage — the second image sits offset
                      // below the first instead of lining up evenly, so the
                      // pair reads as composed rather than a plain two-up
                      // grid. Each image's aspect ratio is set in the data
                      // (defaulting to a safe 4:3) so a portrait source
                      // doesn't get cropped the same as a landscape one.
                      <motion.div key={i} {...fade} className="grid grid-cols-2 gap-4 lg:gap-6 items-start">
                        {block.images?.map((img, j) => (
                          <figure key={j} className={j === 1 ? 'mt-10 lg:mt-16' : ''}>
                            <div className="relative overflow-hidden bg-dark" style={{ aspectRatio: img.aspect || '4 / 3' }}>
                              <motion.div
                                initial={{ scale: 1.1 }}
                                whileInView={{ scale: 1 }}
                                viewport={{ once: true, margin: '-60px' }}
                                transition={{ duration: 2.4, delay: j * 0.1, ease: 'easeOut' }}
                                className="absolute inset-0"
                              >
                                <Image src={img.src} alt={img.caption || ''} fill className="object-cover" sizes="(max-width: 1024px) 50vw, 35vw" quality={84} />
                              </motion.div>
                            </div>
                            {img.caption && (
                              <figcaption className="mt-3 text-dark/40 text-[9px] font-sans tracking-[0.14em] uppercase">
                                {img.caption}
                              </figcaption>
                            )}
                          </figure>
                        ))}
                      </motion.div>
                    )
                  return null
                })
              ) : (
                data.descriptionParagraphs.map((para, i) => (
                  <motion.p key={i} {...fade} className="max-w-2xl text-dark/65 font-sans font-light text-[15px] leading-[1.95]">
                    {para}
                  </motion.p>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── RESIDENCES & PRICING ─────────────── */}
      <section id="residences" className="bg-cream py-20 lg:py-28 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <Eyebrow>Residences &amp; Pricing</Eyebrow>
          <Heading className="mt-3 mb-4">Available Homes</Heading>
          <p className="text-dark/55 text-sm font-sans font-light max-w-lg leading-relaxed mb-12">
            Prices are indicative and subject to availability. Flexible payment plans are available — typically a
            20% deposit with the balance spread through construction.
          </p>

          {data.availableUnits.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.availableUnits.map((u, i) => (
                <motion.div
                  key={u.type}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ margin: '-60px' }}
                  transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6 }}
                  className="bg-white border border-dark/10 p-7 flex flex-col hover:border-gold/40 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-[border-color,box-shadow] duration-300"
                >
                  <p className="text-gold text-[9px] font-sans font-semibold tracking-[0.22em] uppercase mb-4">Available</p>
                  <h3 className="font-serif text-lg text-dark font-normal" style={{ letterSpacing: '0.01em' }}>
                    {u.type}
                  </h3>
                  <p className="text-dark/45 text-xs font-sans mt-1.5">{u.size}</p>
                  {u.note && <p className="text-dark/35 text-[11px] font-sans italic mt-1.5 leading-snug">{u.note}</p>}

                  <p className="font-serif text-dark text-[1.35rem] font-light mt-6">{u.priceRange ?? u.price}</p>
                  {kesStringToNumber(u.price) && (
                    <p className="text-dark/40 text-[11px] font-sans mt-0.5">{approxUsd(kesStringToNumber(u.price)!)}</p>
                  )}

                  {u.roi && (
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <div className="bg-dark/[0.04] px-3 py-2.5 text-center">
                        <p className="text-dark/35 text-[7.5px] font-sans tracking-[0.14em] uppercase mb-1">ROI · furnished</p>
                        <p className="text-gold-dark font-sans font-semibold text-sm tabular-nums">{u.roi.furnished}</p>
                      </div>
                      <div className="bg-dark/[0.04] px-3 py-2.5 text-center">
                        <p className="text-dark/35 text-[7.5px] font-sans tracking-[0.14em] uppercase mb-1">ROI · unfurnished</p>
                        <p className="text-dark/70 font-sans font-semibold text-sm tabular-nums">{u.roi.unfurnished}</p>
                      </div>
                    </div>
                  )}

                  <a
                    href={waLink(data.name, u.type)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackConversion('whatsapp', { project: data.name, unit: u.type })}
                    className="mt-6 text-center bg-dark text-white py-3 text-[10px] font-sans font-semibold tracking-[0.18em] uppercase hover:bg-gold-dark transition-colors"
                  >
                    Enquire
                  </a>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-dark/55 text-sm font-sans">Contact our team for current availability and pricing.</p>
          )}

          {data.soldOutUnits.length > 0 && (
            <div className="mt-9 border-t border-dark/10 pt-6">
              <p className="text-dark/35 text-[10px] font-sans tracking-[0.22em] uppercase mb-3">Sold Out</p>
              <div className="flex flex-wrap gap-x-7 gap-y-1.5">
                {data.soldOutUnits.map((u) => (
                  <span key={u.type} className="text-dark/40 text-[13px] font-sans">
                    {u.type} <span className="text-dark/25">· {u.size}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="mt-10 text-dark/50 text-xs font-sans font-light">
            Detailed floor plans are in the brochure.{' '}
            <button
              type="button"
              onClick={() => setBrochureOpen(true)}
              className="text-gold font-semibold hover:text-gold-dark underline underline-offset-2 transition-colors"
            >
              Download the brochure
            </button>
            .
          </p>
        </div>
      </section>

      {/* ─────────────── RENTAL WAITLIST ─────────────── */}
      {data.rentalWaitlist && (
        <section className="bg-dark py-16 lg:py-20">
          <div className="max-w-3xl mx-auto px-6 lg:px-10 text-center">
            <Eyebrow light>Rentals</Eyebrow>
            <Heading light className="mt-3 mb-4">Interested in Renting at {shortName}?</Heading>
            <p className="text-white/60 text-sm font-sans font-light max-w-xl mx-auto leading-relaxed mb-8">
              Units at {shortName} will soon be available to rent. Register your interest and we&apos;ll reach
              out the moment a unit matching your needs is ready.
            </p>
            <Link href={`/rent?interest=${encodeURIComponent(data.name)}`} className={btnGhostLight}>
              Join the Rental Waitlist <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      )}

      {/* ─────────────── AMENITY SHOWCASE ─────────────── */}
      <AmenityShowcase amenities={data.amenities} />

      {/* ─────────────── EVERY RESIDENCE INCLUDES ─────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <div className="max-w-5xl mx-auto px-6 lg:px-10">
          <Eyebrow>Amenities</Eyebrow>
          <Heading className="mt-3 mb-3">Every Residence Includes</Heading>
          <p className="text-dark/50 text-sm font-sans font-light max-w-lg leading-relaxed mb-12">
            A quick reference of what comes standard — see them in full in the gallery above.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
            {data.amenityList.map((item, i) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ margin: '-60px' }}
                transition={{ duration: 0.5, delay: (i % 9) * 0.04 }}
                className="flex items-start gap-3 py-3 border-b border-dark/8 text-[13.5px] text-dark/65 font-sans font-light leading-snug"
              >
                <Check size={13} className="text-gold shrink-0 mt-1" strokeWidth={2.5} />
                {item}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── FLOOR PLANS ─────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <Eyebrow>Floor Plans</Eyebrow>
          <Heading className="mt-3 mb-3">Unit Layouts</Heading>

          {planTabs.length === 0 ? (
            /* ── No floor plans published for this project yet ── */
            <div className="max-w-lg mt-7">
              <p className="text-dark/55 text-sm font-sans font-light leading-relaxed mb-8">
                Detailed floor plans for {shortName} aren&apos;t published online yet. Request a callback,
                or message our property advisor directly on WhatsApp, and we&apos;ll share them with you.
              </p>
              {callbackSent ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-gold/30 bg-gold/5 p-6 flex items-start gap-3"
                >
                  <Check size={16} className="text-gold shrink-0 mt-0.5" strokeWidth={2.5} />
                  <p className="text-dark/70 text-sm font-sans font-light leading-relaxed">
                    Thank you — a property advisor will call you shortly with floor plans for {shortName}.
                  </p>
                </motion.div>
              ) : (
                <div className="bg-cream border border-dark/10 p-6 sm:p-7">
                  <LeadForm
                    variant="compact"
                    leadType="floor-plan-callback"
                    project={data.name}
                    source={`Floor plan callback — ${data.name}`}
                    submitLabel="Request a callback"
                    onSuccess={() => setCallbackSent(true)}
                  />
                </div>
              )}
              <a
                href={waLink(data.name, 'floor plans')}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackConversion('whatsapp', { project: data.name, source: 'floor-plans' })}
                className="mt-5 inline-flex items-center gap-2 text-[11px] font-sans font-semibold tracking-[0.18em] uppercase text-gold hover:text-gold-dark transition-colors"
              >
                <MessageCircle size={13} /> Or WhatsApp us directly
              </a>
            </div>
          ) : !plansUnlocked ? (
            /* ── Floor plans exist but are gated behind a quick form ── */
            <div className="mt-7">
              <p className="text-dark/55 text-sm font-sans font-light max-w-lg leading-relaxed mb-8">
                Detailed floor plans for every unit type at {shortName} are ready to view — share a few
                details and we&apos;ll unlock them instantly.
              </p>
              <div className="relative border border-dark/10 overflow-hidden">
                <div className="relative w-full" style={{ aspectRatio: '7/5' }}>
                  <Image
                    src={(planTabs[0].plans[0] ?? activePlans[0]).src}
                    alt=""
                    fill
                    quality={60}
                    sizes="100vw"
                    className="object-contain p-10 blur-lg scale-105 opacity-40 select-none pointer-events-none"
                  />
                </div>
                <div className="absolute inset-0 bg-white/30 flex items-center justify-center p-5 sm:p-8">
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.6 }}
                    className="w-full max-w-sm bg-white border border-dark/10 shadow-[0_24px_60px_rgba(0,0,0,0.12)] p-6 sm:p-7"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Lock size={13} className="text-gold" />
                      <p className="text-dark text-[10px] font-sans font-semibold tracking-[0.2em] uppercase">
                        Unlock Floor Plans
                      </p>
                    </div>
                    <LeadForm
                      variant="compact"
                      leadType="floor-plan-request"
                      project={data.name}
                      source={`Floor plan gate — ${data.name}`}
                      submitLabel="View floor plans"
                      onSuccess={() => {
                        localStorage.setItem(`floorplans-unlocked-${data.slug}`, '1')
                        setPlansUnlocked(true)
                      }}
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          ) : (
            /* ── Unlocked — the full floor-plan browser ── */
            <>
              <p className="text-dark/45 text-[11px] font-sans tracking-wide flex items-center gap-1.5 mb-9 mt-3">
                <ZoomIn size={12} className="text-gold" /> Tap any plan to view it full-screen.
              </p>

              {planTabs.length > 1 && (
              <div className="flex flex-wrap border border-dark/15 w-fit mb-9">
                {planTabs.map((t, i) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setPlanTab(i)}
                    className={`px-5 py-3 text-[10px] font-sans font-semibold tracking-[0.18em] uppercase transition-colors ${
                      planTab === i ? 'bg-dark text-white' : 'text-dark/45 hover:text-dark hover:bg-dark/5'
                    }`}
                  >
                    {t.label}
                    <span className="text-dark/30 ml-1.5 font-normal normal-case tracking-normal">
                      {planTab === i ? '' : `(${t.plans.length})`}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {activePlans.length === 1 ? (
              <button
                type="button"
                onClick={() => openLb(activePlans, 0)}
                className="group block w-full bg-[#f6f6f2] border border-dark/10 cursor-zoom-in"
              >
                <div className="relative w-full" style={{ aspectRatio: '7/5' }}>
                  <Image
                    src={activePlans[0].src}
                    alt={activePlans[0].label}
                    fill
                    quality={92}
                    sizes="100vw"
                    className="object-contain p-4 lg:p-10"
                  />
                </div>
                <div className="border-t border-dark/10 px-5 py-3.5 flex items-center justify-between">
                  <span className="text-dark/45 text-[10px] font-sans tracking-[0.16em] uppercase">{activePlans[0].label}</span>
                  <span className="text-gold text-[9px] font-sans font-semibold tracking-[0.16em] uppercase flex items-center gap-1">
                    <ZoomIn size={11} /> Expand
                  </span>
                </div>
              </button>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {activePlans.map((plan, i) => (
                  <button
                    key={plan.src}
                    type="button"
                    onClick={() => openLb(activePlans, i)}
                    className="group text-left bg-[#f6f6f2] border border-dark/10 hover:border-gold/40 transition-colors"
                  >
                    <div className="relative w-full" style={{ aspectRatio: '1/1' }}>
                      <Image
                        src={plan.src}
                        alt={plan.label}
                        fill
                        quality={70}
                        sizes="(max-width: 640px) 50vw, 33vw"
                        className="object-contain p-3"
                      />
                    </div>
                    <p className="border-t border-dark/10 px-3 py-2.5 text-dark/55 text-[10.5px] font-sans leading-tight">
                      {plan.label}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setBrochureOpen(true)}
              className="mt-9 inline-flex items-center gap-2 border border-dark/25 text-dark px-7 py-3.5 text-[11px] font-sans font-semibold tracking-[0.18em] uppercase hover:bg-dark hover:text-white transition-all"
            >
              <Download size={13} /> Brochure with all plans
            </button>
            </>
          )}
        </div>
      </section>

      {/* ─────────────── VIRTUAL TOURS ─────────────── */}
      {data.vrTours && data.vrTours.length > 0 && (
        <section className="bg-white py-20 lg:py-28">
          <div className="max-w-6xl mx-auto px-6 lg:px-10">
            <Eyebrow>Virtual Tours</Eyebrow>
            <Heading className="mt-3 mb-12">Walk Through in 360°</Heading>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.vrTours.map((tour) => (
                <a key={tour.title} href={tour.url} target="_blank" rel="noopener noreferrer" className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden mb-4">
                    <Image
                      src={tour.thumbnail}
                      alt={tour.title}
                      fill
                      sizes="33vw"
                      quality={80}
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-dark/35 group-hover:bg-dark/20 transition-colors flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full border border-white/70 flex items-center justify-center group-hover:border-gold-light transition-colors">
                        <span className="w-0 h-0 border-y-[7px] border-y-transparent border-l-[12px] border-l-white ml-1 group-hover:border-l-gold-light transition-colors" />
                      </span>
                    </div>
                    <span className="absolute top-3 left-3 bg-dark/60 backdrop-blur-sm px-2.5 py-1 text-white text-[8px] font-sans tracking-[0.18em]">
                      {tour.category}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg text-dark font-normal mb-1.5 group-hover:text-gold transition-colors" style={{ letterSpacing: '0.01em' }}>
                    {tour.title}
                  </h3>
                  <p className="text-dark/50 text-[12px] font-sans font-light leading-[1.7]">{tour.description}</p>
                  <span className="mt-2.5 inline-flex items-center gap-1.5 text-[9px] font-sans font-semibold tracking-[0.18em] uppercase text-gold group-hover:text-gold-dark transition-colors">
                    Launch tour <ExternalLink size={9} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─────────────── THE CASE ─────────────── */}
      <section className="bg-dark py-20 lg:py-28">
        <div className="max-w-5xl mx-auto px-6 lg:px-10">
          <Eyebrow light>The Case for {shortName}</Eyebrow>
          <Heading light className="mt-3 mb-10">Why Invest Here</Heading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14">
            {data.investmentPoints.map((p, i) => (
              <motion.div
                key={i}
                {...fade}
                className="flex gap-3.5 py-5 px-3 -mx-3 border-b border-white/10 hover:bg-white/[0.03] transition-colors duration-300"
              >
                <Check size={14} className="text-gold-light shrink-0 mt-1" strokeWidth={2.5} />
                <p className="text-white/70 text-[13.5px] font-sans font-light leading-relaxed">{p}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── LOCATION ─────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 items-center">
          <div>
            <Eyebrow>Location</Eyebrow>
            <Heading className="mt-3 mb-7">{data.locationFull}</Heading>
            <ul className="space-y-3.5 mb-9">
              {data.locationAdvantages.map((a) => (
                <li key={a} className="flex items-start gap-3 text-[13.5px] text-dark/65 font-sans font-light leading-snug">
                  <MapPin size={13} className="text-gold shrink-0 mt-1" />
                  {a}
                </li>
              ))}
            </ul>
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[10px] font-sans font-semibold tracking-[0.18em] uppercase text-gold hover:text-gold-dark transition-colors"
            >
              Get directions <ArrowUpRight size={12} />
            </a>
          </div>
          <div className="h-[380px] lg:h-[440px] border border-dark/10">
            <iframe
              src={data.mapSrc}
              width="100%"
              height="100%"
              style={{ border: 0, display: 'block' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`Map — ${data.name}`}
            />
          </div>
        </div>
      </section>

      {/* ─────────────── CTA ─────────────── */}
      <section className="bg-cream py-20 lg:py-24 border-t border-dark/10">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <Eyebrow>{data.statusLabel}</Eyebrow>
          <Heading className="mt-3 mb-4">Arrange a Private Viewing</Heading>
          <p className="text-dark/55 text-sm font-sans font-light max-w-md mx-auto leading-relaxed mb-9">
            Visit the Ivy Park sales suite on Kirichwa Road, Kilimani — or speak with a consultant about {shortName}.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={`tel:${PHONE_RAW}`} onClick={() => trackConversion('call', { project: data.name })} className={btnPrimary}>
              <Phone size={13} /> {PHONE_PRETTY}
            </a>
            <a href={`tel:${PHONE2_RAW}`} onClick={() => trackConversion('call', { project: data.name })} className={btnPrimary}>
              <Phone size={13} /> {PHONE2_PRETTY}
            </a>
            <a href={wa} target="_blank" rel="noreferrer" onClick={() => trackConversion('whatsapp', { project: data.name })} className={btnGhost}>
              <MessageCircle size={13} /> WhatsApp ({PHONE_PRETTY})
            </a>
            <a href={wa2} target="_blank" rel="noreferrer" onClick={() => trackConversion('whatsapp', { project: data.name })} className={btnGhost}>
              <MessageCircle size={13} /> WhatsApp ({PHONE2_PRETTY})
            </a>
            <button type="button" onClick={() => setBrochureOpen(true)} className={btnGhost}>
              <Download size={13} /> Brochure
            </button>
          </div>
        </div>
      </section>

      {/* ─────────────── RELATED ─────────────── */}
      {others.length > 0 && (
        <section className="bg-white py-20 lg:py-28">
          <div className="max-w-6xl mx-auto px-6 lg:px-10">
            <Eyebrow>Explore More</Eyebrow>
            <Heading className="mt-3 mb-12">Other Developments</Heading>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {others.map((proj, i) => (
                <motion.div
                  key={proj.slug}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ margin: '-60px' }}
                  transition={{ duration: 0.65, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link href={`/${proj.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden mb-5 bg-dark">
                      <motion.div
                        initial={{ scale: 1.1 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ margin: '-60px' }}
                        transition={{ duration: 2.2, ease: 'easeOut' }}
                        className="absolute inset-0"
                      >
                        <Image
                          src={proj.heroImage}
                          alt={proj.name}
                          fill
                          sizes="33vw"
                          quality={80}
                          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                        />
                      </motion.div>
                      <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-dark/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 pb-4 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                        <span className="text-white text-[10px] font-sans font-semibold tracking-[0.18em] uppercase">
                          Explore
                        </span>
                        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-gold text-dark">
                          <ArrowUpRight size={13} />
                        </span>
                      </div>
                      <span className="absolute top-3 left-3 bg-dark/60 backdrop-blur-sm px-2.5 py-1 text-white text-[8px] font-sans font-semibold tracking-[0.18em]">
                        {proj.statusLabel}
                      </span>
                    </div>
                    <p className="text-gold text-[8.5px] font-sans font-semibold tracking-[0.22em] uppercase mb-2">
                      {proj.locationLabel}
                    </p>
                    <h3 className="font-serif text-lg text-dark font-normal leading-tight group-hover:text-gold transition-colors" style={{ letterSpacing: '0.01em' }}>
                      {proj.name}
                    </h3>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─────────────── FLOATING RESERVE BAR ─────────────── */}
      <FloatingReserveBar
        shortName={shortName}
        priceLabel={from?.label ?? null}
        units={[...data.availableUnits, ...data.soldOutUnits]}
        locationLabel={data.locationLabel}
      />

      {/* ─────────────── LIGHTBOX ─────────────── */}
      <AnimatePresence>
        {lb && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[70] bg-dark/95 flex items-center justify-center p-4"
            onClick={closeLb}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={closeLb}
              aria-label="Close"
              className="absolute top-5 right-5 text-white/60 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            {lb.imgs.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); stepLb(-1) }}
                  aria-label="Previous"
                  className="absolute left-3 md:left-8 text-white/50 hover:text-white transition-colors p-2"
                >
                  <ChevronLeft size={30} />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); stepLb(1) }}
                  aria-label="Next"
                  className="absolute right-3 md:right-8 text-white/50 hover:text-white transition-colors p-2"
                >
                  <ChevronRight size={30} />
                </button>
              </>
            )}
            <div className="relative w-full max-w-5xl aspect-[3/2]" onClick={(e) => e.stopPropagation()}>
              <Image
                src={lb.imgs[lb.i].src}
                alt={lb.imgs[lb.i].label}
                fill
                className="object-contain"
                sizes="92vw"
                quality={92}
              />
            </div>
            <p className="absolute bottom-5 inset-x-0 text-center text-white/45 text-[10px] font-sans tracking-[0.2em] uppercase px-6">
              {lb.imgs[lb.i].label}
              {lb.imgs.length > 1 && ` — ${lb.i + 1} / ${lb.imgs.length}`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <BrochureModal
        isOpen={brochureOpen}
        onClose={() => setBrochureOpen(false)}
        projectName={data.name}
        brochurePath={data.brochurePath}
      />
    </>
  )
}
