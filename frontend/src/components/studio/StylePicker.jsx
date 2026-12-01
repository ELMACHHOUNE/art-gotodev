import { Check } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { cn, translateOr } from '../../lib/utils'
import { SafeImage } from '../ui/SafeImage'

export function StylePicker({ styles, value, onChange }) {
  const { t } = useI18n()

  return (
    <section className="p-4" aria-labelledby="styles-panel-title">
      <p id="styles-panel-title" className="label-mono">
        {t('studio.styles')}
      </p>
      <div className="mt-3 flex flex-col gap-1.5">
        {styles.map((style) => {
          const active = style.id === value
          const name = translateOr(t, `styleNames.${style.id}`, style.name)
          return (
            <button
              key={style.id}
              type="button"
              onClick={() => onChange(style.id)}
              aria-pressed={active}
              className={cn(
                'flex w-full items-center gap-3 border p-2 text-start transition-colors',
                active
                  ? 'border-primary bg-primary/5'
                  : 'border-line bg-surface hover:border-ink/30 hover:bg-background',
              )}
            >
              <span className="h-11 w-9 shrink-0 overflow-hidden bg-muted">
                <SafeImage src={style.preview} alt="" className="h-full w-full object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium leading-tight text-ink">{name}</span>
                <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.13em] text-secondary">
                  {style.category}
                </span>
              </span>
              {active ? <Check size={14} className="shrink-0 text-primary" aria-hidden="true" /> : null}
            </button>
          )
        })}
      </div>
    </section>
  )
}
