import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

const SIZES = {
  sm: 'text-[21px]',
  md: 'text-[26px]',
  lg: 'text-[38px]',
  xl: 'text-[54px]',
}

export function Wordmark({
  to = '/',
  showParent = true,
  inverted = false,
  size = 'md',
  className,
  onClick,
}) {
  const content = (
    <span className="inline-flex items-baseline gap-2" dir="ltr">
      {showParent ? (
        <span
          className={cn(
            'font-body text-[11px] font-medium tracking-[-0.01em]',
            inverted ? 'text-white/55' : 'text-secondary',
          )}
        >
          GoToDev
        </span>
      ) : null}
      <span
        className={cn(
          'brand-wordmark font-display font-semibold leading-none tracking-[-0.055em]',
          SIZES[size] || SIZES.md,
          inverted ? 'text-white' : 'text-ink',
        )}
      >
        art<span className="text-primary">/</span>
      </span>
    </span>
  )

  if (!to) return <span className={className}>{content}</span>

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn('inline-flex items-center transition-opacity hover:opacity-70', className)}
      aria-label="GoToDev Art — home"
    >
      {content}
    </Link>
  )
}

export function LogoEmblem({ inverted = false, className, width = 34 }) {
  return (
    <img
      src="/brand/logo-symbol.svg"
      alt=""
      width={width}
      height={width}
      className={cn('select-none', inverted && 'opacity-90', className)}
      aria-hidden="true"
    />
  )
}
