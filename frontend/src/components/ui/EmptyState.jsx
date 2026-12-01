import { AlertTriangle } from 'lucide-react'
import { cn } from '../../lib/utils'
import { GeometricLoader } from './GeometricLoader'

export function EmptyState({ icon: Icon, eyebrow, title, body, action, className, children }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center border border-dashed border-line bg-surface/60 px-6 py-14 text-center',
        className,
      )}
    >
      {Icon ? (
        <span className="mb-5 flex h-12 w-12 items-center justify-center border border-line bg-background text-ink">
          <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
        </span>
      ) : (
        <span className="mb-5 block h-10 w-10 border border-line bg-background" aria-hidden="true" />
      )}
      {eyebrow ? <p className="label-mono mb-2">{eyebrow}</p> : null}
      <h3 className="max-w-md text-balance font-display text-2xl tracking-[-0.025em] text-ink">{title}</h3>
      {body ? <p className="mt-3 max-w-md text-ui leading-relaxed text-secondary">{body}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
      {children}
    </div>
  )
}

export function ErrorState({ title, body, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-4 border border-error/25 bg-error/5 p-6 text-start',
        className,
      )}
      role="alert"
    >
      <AlertTriangle size={20} className="text-error" aria-hidden="true" />
      <div>
        <h3 className="font-display text-xl tracking-[-0.02em] text-ink">{title}</h3>
        {body ? <p className="mt-2 max-w-lg text-ui leading-relaxed text-secondary">{body}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function LoadingState({ label, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-5 py-16 text-center', className)}>
      <GeometricLoader label={label} />
      <p className="label-mono">{label}</p>
    </div>
  )
}
