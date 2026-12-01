import { cn } from '../../lib/utils'

const VARIANTS = {
  default: 'border-line bg-surface text-secondary',
  primary: 'border-primary/25 bg-primary/5 text-primary',
  solid: 'border-ink bg-ink text-white',
  success: 'border-success/25 bg-success/5 text-success',
  error: 'border-error/25 bg-error/5 text-error',
  warning: 'border-warning/25 bg-warning/5 text-warning',
  outline: 'border-ink/20 bg-transparent text-ink',
  inverted: 'border-white/20 bg-white/10 text-white',
}

export function Badge({ variant = 'default', className, children, dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xs border px-2 py-1 font-mono text-[10px] uppercase leading-none tracking-[0.14em]',
        VARIANTS[variant] || VARIANTS.default,
        className,
      )}
    >
      {dot ? (
        <span
          className={cn(
            'status-dot',
            variant === 'success' && 'bg-success',
            variant === 'error' && 'bg-error',
            variant === 'warning' && 'bg-warning',
            variant === 'primary' && 'bg-primary',
            variant === 'inverted' && 'bg-white',
            !['success', 'error', 'warning', 'primary', 'inverted'].includes(variant) && 'bg-secondary',
          )}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  )
}
