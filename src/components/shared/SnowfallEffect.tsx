'use client'

import { useMemo } from 'react'

const FLAKE_COUNT = 28

export default function SnowfallEffect() {
  // Random per flake, but this only ever renders on the client (loaded via
  // next/dynamic with ssr: false), so there's no server/client mismatch to
  // worry about from using Math.random() here.
  const flakes = useMemo(
    () =>
      Array.from({ length: FLAKE_COUNT }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        duration: 12 + Math.random() * 10,
        delay: Math.random() * -20,
        drift: (Math.random() - 0.5) * 60,
        gold: Math.random() < 0.35,
      })),
    [],
  )

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden pointer-events-none" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            backgroundColor: f.gold ? 'rgba(201,168,76,0.55)' : 'rgba(255,255,255,0.65)',
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            ['--drift' as string]: `${f.drift}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}
