import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '../../lib/utils'

export function GeometricLoader({ size = 44, label = 'Loading', className }) {
  const reduceMotion = useReducedMotion()

  return (
    <div
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
      role="status"
      aria-label={label}
    >
      <motion.span
        className="absolute inset-0 border border-primary/80"
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={reduceMotion ? undefined : { duration: 2.4, repeat: Infinity, ease: 'linear' }}
      />
      <motion.span
        className="absolute inset-[20%] border border-ink/25"
        animate={reduceMotion ? undefined : { rotate: -360 }}
        transition={reduceMotion ? undefined : { duration: 3.2, repeat: Infinity, ease: 'linear' }}
      />
      <motion.span
        className="absolute inset-[42%] bg-primary"
        animate={reduceMotion ? undefined : { opacity: [0.35, 1, 0.35] }}
        transition={reduceMotion ? undefined : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <span className="sr-only">{label}</span>
    </div>
  )
}
