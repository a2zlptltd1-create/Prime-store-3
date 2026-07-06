'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function Preloader() {
  const [done, setDone] = React.useState(false)
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    let raf: number
    let start: number | null = null
    const duration = 1500
    const tick = (t: number) => {
      if (start === null) start = t
      const elapsed = t - start
      const pct = Math.min(100, Math.round((elapsed / duration) * 100))
      setProgress(pct)
      if (pct < 100) {
        raf = requestAnimationFrame(tick)
      } else {
        setTimeout(() => setDone(true), 350)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0B]"
          exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
        >
          {/* ambient glow */}
          <div className="pointer-events-none absolute inset-0 opacity-60">
            <div className="absolute left-1/2 top-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(201,162,39,0.18),transparent_60%)]" />
          </div>

          <div className="relative flex flex-col items-center">
            {/* Animated gem + P mark */}
            <svg width="84" height="84" viewBox="0 0 48 48" className="drop-shadow-[0_0_24px_rgba(201,162,39,0.45)]">
              <defs>
                <linearGradient id="psPreGold" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F3D98B" />
                  <stop offset="0.5" stopColor="#C9A227" />
                  <stop offset="1" stopColor="#9A7416" />
                </linearGradient>
              </defs>
              <motion.path
                d="M24 3 L43 13.5 L43 34.5 L24 45 L5 34.5 L5 13.5 Z"
                fill="none"
                stroke="url(#psPreGold)"
                strokeWidth="2"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.2, ease: 'easeInOut' }}
              />
              <motion.path
                d="M19 14 L32 14 C36.4183 14 40 17.5817 40 22 C40 26.4183 36.4183 30 32 30 L25 30 L25 36 L19 36 Z"
                fill="url(#psPreGold)"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.5, ease: 'easeOut' }}
                style={{ transformOrigin: 'center' }}
              />
              <motion.path
                d="M25 18 L25 26 L32 26 C34.2091 26 36 24.2091 36 22 C36 19.7909 34.2091 18 32 18 Z"
                fill="#0B0B0B"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.4 }}
              />
            </svg>

            <motion.div
              className="mt-6 font-display text-2xl font-bold tracking-[0.3em] text-white"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              <span className="text-white">PRIME</span>
              <span className="gold-text-gradient">STORE</span>
            </motion.div>

            <motion.p
              className="mt-2 text-[10px] uppercase tracking-[0.45em] text-white/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              Premium Fashion · Beauty
            </motion.p>

            {/* progress bar */}
            <div className="mt-8 h-[2px] w-56 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full gold-gradient"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-3 text-[11px] tabular-nums tracking-widest text-white/40">
              {progress.toString().padStart(3, '0')}%
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
