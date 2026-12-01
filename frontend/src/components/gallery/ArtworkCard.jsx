import { ArrowUpRight, Download, Heart, ImageOff } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { resolveMediaUrl } from '../../lib/api'
import { translateOr } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { GeometricLoader } from '../ui/GeometricLoader'
import { SafeImage } from '../ui/SafeImage'

const ACTIVE = new Set(['queued', 'processing'])

export function ArtworkCard({ item, onOpen, onFavorite, onDownload, busy }) {
  const { t, formatDate } = useI18n()
  const styleName = translateOr(t, `styleNames.${item.style_id}`, item.style_name)
  const resultUrl = resolveMediaUrl(item.result?.url)
  const isActive = ACTIVE.has(item.status)

  return (
    <article className="group relative flex h-full flex-col border border-line bg-surface transition-colors duration-300 hover:border-ink/40">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="block w-full text-start"
        aria-label={`${t('gallery.open')} — ${item.title}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          {resultUrl ? (
            <SafeImage
              src={resultUrl}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.025]"
            />
          ) : isActive ? (
            <div className="flex h-full items-center justify-center">
              <GeometricLoader label={t(`studio.${item.status}`)} />
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-secondary">
              <ImageOff size={24} strokeWidth={1.4} aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.14em]">{t('studio.failed')}</span>
            </div>
          )}

          <Badge variant="solid" className="absolute start-3 top-3">
            {styleName}
          </Badge>
          {item.status !== 'completed' ? (
            <Badge
              variant={item.status === 'failed' ? 'error' : 'warning'}
              className="absolute bottom-3 start-3"
              dot
            >
              {t(`studio.${item.status}`)}
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-1 items-start justify-between gap-3 border-t border-line p-4">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg tracking-[-0.02em] text-ink">{item.title}</h3>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.13em] text-secondary">
              {formatDate(item.created_at)}
              {item.result ? ` · ${item.result.width} × ${item.result.height}` : ''}
            </p>
          </div>
          <ArrowUpRight
            size={15}
            className="mt-1 shrink-0 text-secondary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            aria-hidden="true"
          />
        </div>
      </button>

      <div className="absolute end-3 top-3 z-10 flex items-center gap-1">
        <button
          type="button"
          onClick={() => onFavorite(item)}
          disabled={busy}
          aria-pressed={item.favorite}
          aria-label={item.favorite ? t('gallery.unfavorite') : t('gallery.favorite')}
          className={
            item.favorite
              ? 'flex h-8 w-8 items-center justify-center border border-primary bg-primary text-white transition-colors'
              : 'flex h-8 w-8 items-center justify-center border border-ink bg-ink text-white transition-colors hover:bg-primary hover:border-primary'
          }
        >
          <Heart size={14} fill={item.favorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
        {resultUrl ? (
          <button
            type="button"
            onClick={() => onDownload(item)}
            aria-label={t('gallery.download')}
            className="flex h-8 w-8 items-center justify-center border border-ink bg-ink text-white transition-colors hover:border-primary hover:bg-primary"
          >
            <Download size={14} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </article>
  )
}
