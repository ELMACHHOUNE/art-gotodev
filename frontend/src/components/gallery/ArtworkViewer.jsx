import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Heart, Trash2 } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { downloadMediaUrl, resolveMediaUrl } from '../../lib/api'
import { formatDuration, translateOr } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { GeometricLoader } from '../ui/GeometricLoader'
import { Modal } from '../ui/Modal'
import { SafeImage } from '../ui/SafeImage'

const STATUS_VARIANTS = {
  completed: 'success',
  processing: 'warning',
  queued: 'warning',
  failed: 'error',
}

export function ArtworkViewer({
  open,
  item,
  onClose,
  onFavorite,
  onDelete,
  onDownload,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  busy,
}) {
  const { t, formatDate, isRTL } = useI18n()
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setConfirmDelete(false)
  }, [item?.id, open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') onPrev?.()
      if (event.key === 'ArrowRight') onNext?.()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onPrev, onNext])

  if (!item) return null

  const styleName = translateOr(t, `styleNames.${item.style_id}`, item.style_name)
  const resultUrl = resolveMediaUrl(item.result?.url)
  const sourceUrl = resolveMediaUrl(item.source?.url)
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft
  const NextIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item.title}
      eyebrow={styleName}
      size="xl"
      closeLabel={t('common.close')}
      bodyClassName="bg-background"
      footer={
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              className="flex h-9 w-9 items-center justify-center border border-line bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              aria-label={t('gallery.prev')}
            >
              <PrevIcon size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              className="flex h-9 w-9 items-center justify-center border border-line bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              aria-label={t('gallery.next')}
            >
              <NextIcon size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-secondary">
            {item.result ? `${item.result.width} × ${item.result.height}` : t(`studio.${item.status}`)}
          </p>
        </div>
      }
    >
      <div className="grid lg:grid-cols-12">
        <div className="border-b border-line lg:col-span-7 lg:border-b-0 lg:border-e">
          <div className="transparency-grid flex min-h-[300px] items-center justify-center p-4 sm:p-6">
            {resultUrl ? (
              <SafeImage
                src={resultUrl}
                alt={item.title}
                className="max-h-[52vh] w-auto max-w-full object-contain lg:max-h-[68vh]"
              />
            ) : item.status === 'failed' ? (
              <div className="max-w-sm text-center">
                <p className="font-display text-2xl text-ink">{t('studio.errorTitle')}</p>
                <p className="mt-2 text-ui-sm text-secondary">{item.error || t('studio.errorBody')}</p>
              </div>
            ) : (
              <GeometricLoader label={t(`studio.${item.status}`)} size={54} />
            )}
          </div>
        </div>

        <div className="flex flex-col lg:col-span-5">
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <Badge variant={STATUS_VARIANTS[item.status] || 'default'} dot>
                {t(`studio.${item.status}`)}
              </Badge>
              <span className="font-mono text-[10px] uppercase tracking-[0.13em] text-secondary">
                {formatDate(item.created_at)}
              </span>
            </div>

            <div className="mt-6 divide-y divide-line border-y border-line">
              <MetaRow label={t('gallery.style')} value={styleName} />
              <MetaRow label={t('gallery.model')} value={item.model} />
              <MetaRow
                label={t('studio.statusLabel')}
                value={
                  item.provider === 'meta'
                    ? t('studio.providerMeta')
                    : item.provider === 'gemini'
                      ? t('studio.providerGemini')
                      : item.provider === 'openrouter'
                        ? t('studio.providerOpenRouter')
                        : item.provider === 'openai'
                          ? t('studio.providerOpenAI')
                          : item.provider === 'kie'
                            ? t('studio.providerKie')
                            : t('studio.providerLocal')
                }
              />
              <MetaRow
                label={t('studio.duration')}
                value={formatDuration(item.duration_ms) || t('studio.durationPending')}
              />
              <MetaRow
                label={t('gallery.resolution')}
                value={item.result ? `${item.result.width} × ${item.result.height}` : t('studio.noResult')}
              />
            </div>

            {item.prompt ? (
              <div className="mt-5">
                <p className="label-mono">{t('studio.prompt')}</p>
                <p className="mt-2 text-ui-sm leading-relaxed text-secondary">{item.prompt}</p>
              </div>
            ) : null}

            {sourceUrl ? (
              <div className="mt-6 flex items-center gap-3 border border-line bg-surface p-2">
                <div className="h-14 w-14 shrink-0 overflow-hidden bg-muted">
                  <SafeImage src={sourceUrl} alt={t('gallery.source')} className="h-full w-full object-cover" />
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-secondary">
                    {t('gallery.source')}
                  </p>
                  <p className="mt-1 text-[11px] text-secondary">
                    {item.source.width} × {item.source.height} · {item.source.format}
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-auto border-t border-line bg-surface p-5 sm:p-6">
            {confirmDelete ? (
              <div className="border border-error/30 bg-error/5 p-3">
                <p className="font-display text-lg tracking-[-0.02em] text-ink">{t('gallery.deleteConfirm')}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-secondary">{t('gallery.deleteBody')}</p>
                <div className="mt-3 flex gap-2">
                  <Button variant="danger" size="sm" onClick={() => onDelete(item)} disabled={busy}>
                    {t('gallery.confirm')}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                    {t('gallery.cancel')}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={item.favorite ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => onFavorite(item)}
                  disabled={busy}
                  aria-pressed={item.favorite}
                >
                  <Heart size={13} fill={item.favorite ? 'currentColor' : 'none'} aria-hidden="true" />
                  {item.favorite ? t('gallery.unfavorite') : t('gallery.favorite')}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => (onDownload ? onDownload(item) : window.open(downloadMediaUrl(resultUrl), '_blank'))}
                  disabled={!resultUrl}
                >
                  <Download size={13} aria-hidden="true" />
                  {t('gallery.download')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-error hover:bg-error/5"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={13} aria-hidden="true" />
                  {t('gallery.delete')}
                </Button>
              </div>
            )}
            <p className="mt-3 text-[10px] leading-relaxed text-secondary/75">{t('gallery.sessionNote')}</p>
          </div>
        </div>
      </div>
    </Modal>
  )
}

function MetaRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-secondary">{label}</span>
      <span className="max-w-[60%] text-end text-[11px] leading-relaxed text-ink">{value}</span>
    </div>
  )
}
