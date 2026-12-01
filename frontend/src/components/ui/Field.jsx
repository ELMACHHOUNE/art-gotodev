import { useId } from 'react'
import { cn } from '../../lib/utils'
import { useI18n } from '../../i18n/I18nProvider'

export function Field({ label, hint, htmlFor, children, className, action }) {
  return (
    <div className={cn('w-full', className)}>
      {label || action ? (
        <div className="mb-1.5 flex items-end justify-between gap-2">
          {label ? (
            htmlFor ? (
              <label
                htmlFor={htmlFor}
                className="font-mono text-[10px] uppercase leading-tight tracking-[0.15em] text-secondary"
              >
                {label}
              </label>
            ) : (
              <span className="font-mono text-[10px] uppercase leading-tight tracking-[0.15em] text-secondary">
                {label}
              </span>
            )
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
      {children}
      {hint ? <p className="mt-1.5 text-[11px] leading-relaxed text-secondary/80">{hint}</p> : null}
    </div>
  )
}

export function SelectField({ label, value, onChange, options, hint, id, disabled, className }) {
  const generatedId = useId()
  const selectId = id || generatedId
  const { t } = useI18n()

  return (
    <Field label={label} hint={hint} htmlFor={selectId} className={className}>
      <select
        id={selectId}
        className="select-field"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      >
        {options.map((option) => (
          <option key={option.value || 'default'} value={option.value}>
            {option.label || (option.labelKey ? t(option.labelKey) : option.value)}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function Toggle({ label, description, checked, onChange, className, disabled }) {
  const { isRTL } = useI18n()
  const offset = checked ? (isRTL ? -18 : 18) : 0

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex w-full items-center justify-between gap-3 border border-line bg-surface px-3 py-2.5 text-start transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <span className="min-w-0">
        <span className="block text-ui-sm text-ink">{label}</span>
        {description ? <span className="mt-0.5 block text-[11px] leading-snug text-secondary">{description}</span> : null}
      </span>
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full border transition-colors duration-200',
          checked ? 'border-primary bg-primary' : 'border-line bg-muted',
        )}
        aria-hidden="true"
      >
        <span
          className="absolute start-0.5 top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-editorial"
          style={{ transform: `translateX(${offset}px)` }}
        />
      </span>
    </button>
  )
}

export function SegmentedControl({ label, value, onChange, options, hint, className }) {
  const { t } = useI18n()

  return (
    <Field label={label} hint={hint} className={className}>
      <div role="group" className="grid auto-cols-fr grid-flow-col border border-line bg-surface p-0.5">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                'min-w-0 px-2 py-2 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors',
                active ? 'bg-ink text-white' : 'text-secondary hover:text-ink',
              )}
            >
              {option.label || (option.labelKey ? t(option.labelKey) : option.value)}
            </button>
          )
        })}
      </div>
    </Field>
  )
}
