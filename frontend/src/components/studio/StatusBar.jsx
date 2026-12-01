import { Lock } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { cn, formatDuration } from '../../lib/utils'

const DOT = {
  ready: 'bg-secondary',
  queued: 'bg-warning',
  processing: 'bg-warning',
  completed: 'bg-success',
  failed: 'bg-error',
}

export function StatusBar({ current, source, meta }) {
  const { t } = useI18n()
  const status = current?.status || (source ? 'ready' : null)
  const result = current?.result
  const provider =
    current?.provider === 'meta'
      ? t('studio.providerMeta')
      : current?.provider === 'gemini'
        ? t('studio.providerGemini')
        : current?.provider === 'openrouter'
          ? t('studio.providerOpenRouter')
          : current?.provider === 'openai'
            ? t('studio.providerOpenAI')
            : current?.provider === 'kie'
              ? t('studio.providerKie')
              : t('studio.providerLocal')
  const model = current?.model || meta?.model || '—'

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line bg-surface px-3 py-2 font-mono text-[9px] uppercase tracking-[0.11em] text-secondary">
      <span className="flex items-center gap-1.5">
        <span className={cn('status-dot', DOT[status] || 'bg-secondary')} aria-hidden="true" />
        {status ? t(`studio.${status}`) : '—'}
      </span>
      <span className="hidden sm:inline">
        {t('studio.resolution')}: {result ? `${result.width} × ${result.height}` : '—'}
      </span>
      <span>
        {t('studio.format')}: {result?.format || '—'}
      </span>
      <span className="hidden max-w-[190px] truncate md:inline">
        {t('studio.model')}: {model}
      </span>
      <span className="hidden lg:inline">
        {t('studio.duration')}: {formatDuration(current?.duration_ms) || '—'}
      </span>
      <span className="hidden items-center gap-1.5 xl:flex">{provider}</span>
      <span className="ms-auto flex items-center gap-1.5">
        <Lock size={10} aria-hidden="true" />
        {t('studio.session')}
      </span>
    </div>
  )
}
