import { Image as ImageIcon } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { resolveMediaUrl } from '../../lib/api'
import { cn } from '../../lib/utils'
import { SafeImage } from '../ui/SafeImage'

export function HistoryPanel({ items, activeId, onSelect, title }) {
  const { t, formatDate } = useI18n()

  return (
    <section className="border-t border-line p-4" aria-labelledby="history-panel-title">
      <div className="flex items-center justify-between gap-2">
        <p id="history-panel-title" className="label-mono">
          {title || t('studio.history')}
        </p>
        <span className="font-mono text-[9px] tabular-nums tracking-[0.12em] text-secondary">
          {String(items.length).padStart(2, '0')}
        </span>
      </div>

      {items.length ? (
        <div className="mt-3 flex max-h-64 flex-col gap-1.5 overflow-y-auto pe-1">
          {items.map((item) => {
            const active = item.id === activeId
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={active}
                className={cn(
                  'flex w-full items-center gap-2.5 border p-1.5 text-start transition-colors',
                  active
                    ? 'border-primary bg-primary/5'
                    : 'border-line bg-surface hover:border-ink/30 hover:bg-background',
                )}
              >
                <span className="h-10 w-8 shrink-0 overflow-hidden bg-muted">
                  {item.thumb ? (
                    <SafeImage
                      src={resolveMediaUrl(item.thumb)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-secondary">
                      <ImageIcon size={12} aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-medium leading-tight text-ink">
                    {item.title || t('studio.project')}
                  </span>
                  <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
                    {formatDate(item.createdAt, { day: '2-digit', month: 'short' })}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <p className="mt-3 text-[10px] leading-relaxed text-secondary">{t('studio.historyEmpty')}</p>
      )}
    </section>
  )
}
