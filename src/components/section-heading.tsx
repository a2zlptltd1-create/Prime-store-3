'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import type { Route } from '@/lib/router'
import { navigate } from '@/lib/router'

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  action,
}: {
  eyebrow?: string
  title: React.ReactNode
  subtitle?: string
  align?: 'center' | 'left'
  action?: { label: string; route: Route }
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={align === 'center' ? 'flex items-center justify-center gap-2' : 'flex items-center gap-2'}
        >
          <span className="h-px w-6 bg-gold" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">{eyebrow}</span>
          <span className="h-px w-6 bg-gold" />
        </motion.div>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className={align === 'center' ? 'mt-3 text-muted-foreground' : 'mt-3 text-muted-foreground'}
        >
          {subtitle}
        </motion.p>
      )}
      {action && (
        <div className={align === 'center' ? 'mt-5' : 'mt-5'}>
          <button
            onClick={() => navigate(action.route)}
            className="group inline-flex items-center gap-2 text-sm font-semibold text-foreground transition hover:text-gold"
          >
            {action.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      )}
    </div>
  )
}
