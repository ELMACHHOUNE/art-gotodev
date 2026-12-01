import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

const BASE =
  'inline-flex select-none items-center justify-center gap-2 rounded-xs border font-mono uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-200 ease-editorial disabled:cursor-not-allowed disabled:opacity-40 active:translate-y-px'

const VARIANTS = {
  primary: 'border-primary bg-primary text-white hover:border-primary-hover hover:bg-primary-hover',
  secondary: 'border-ink bg-ink text-white hover:border-ink/85 hover:bg-ink/85',
  outline: 'border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-white',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-muted',
  danger: 'border-error bg-error text-white hover:border-error/85 hover:bg-error/85',
  inverted: 'border-white bg-white text-ink hover:bg-white/90',
  invertedOutline: 'border-white/35 bg-transparent text-white hover:border-white hover:bg-white hover:text-ink',
}

const SIZES = {
  sm: 'px-3.5 py-2 text-[10px]',
  md: 'px-5 py-3 text-[11px]',
  lg: 'px-7 py-4 text-[11px]',
}

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return cn(BASE, VARIANTS[variant] || VARIANTS.primary, SIZES[size] || SIZES.md, className)
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', children, ...props }) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </button>
  )
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className, children, ...props }) {
  return (
    <Link to={to} className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </Link>
  )
}
