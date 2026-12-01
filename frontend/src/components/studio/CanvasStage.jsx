import {
  Columns2,
  Download,
  Grid2X2,
  Heart,
  Image as ImageIcon,
  ImagePlus,
  Maximize2,
  Minimize2,
  Scan,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { clamp, cn } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { EmptyState, ErrorState } from '../ui/EmptyState'
import { GeometricLoader } from '../ui/GeometricLoader'
import { SafeImage } from '../ui/SafeImage'
import { ImageCompare } from './ImageCompare'
import { StatusBar } from './StatusBar'

const MODES = [
  { id: 'original', labelKey: 'studio.original', icon: ImageIcon, needsResult: false },
  { id: 'result', labelKey: 'studio.result', icon: Sparkles, needsResult: true },
  { id: 'split', labelKey: 'studio.split', icon: Columns2, needsResult: true },
  { id: 'compare', labelKey: 'studio.compare', icon: Grid2X2, needsResult: true },
]

export function CanvasStage({
  upload,
  current,
  sourceUrl,
  resultUrl,
  mode,
  onModeChange,
  zoom,
  onZoomChange,
  isFullscreen,
  onToggleFullscreen,
  onDownload,
  onFavorite,
  favoriteBusy,
  onGenerate,
  isGenerating,
  onRetry,
  onUpload,
  stageRef,
  pollError,
  meta,
  emptyEyebrow,
  emptyTitle,
  emptyBody,
  emptyCta,
  readyTitle,
  readyBody,
  generateLabel,
  regenerateLabel,
  generatingLabel,
}) {
  const { t } = useI18n()
  const hasResult = Boolean(resultUrl)
  const hasSource = Boolean(sourceUrl)

  return (
    <div
      ref={stageRef}
      className={cn(
        'studio-stage flex min-h-0 flex-1 flex-col bg-background',
        isFullscreen && 'h-screen w-screen',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-background px-3 py-2">
        <div className="flex items-center gap-0.5">
          {MODES.map((item) => {
            const Icon = item.icon
            const disabled = item.needsResult ? !hasResult : !hasSource
            const active = mode === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onModeChange(item.id)}
                disabled={disabled}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-2 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors disabled:cursor-not-allowed disabled:opacity-30',
                  active ? 'bg-ink text-white' : 'text-secondary hover:bg-muted hover:text-ink',
                )}
              >
                <Icon size={12} aria-hidden="true" />
                <span className="hidden xs:inline">{t(item.labelKey)}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-0.5">
          <ToolButton
            label={t('studio.zoomOut')}
            onClick={() => onZoomChange(clamp(zoom - 0.15, 0.5, 2.5))}
            disabled={!hasSource && !hasResult}
          >
            <ZoomOut size={13} aria-hidden="true" />
          </ToolButton>
          <span className="min-w-[36px] text-center font-mono text-[9px] tabular-nums text-secondary">
            {Math.round(zoom * 100)}%
          </span>
          <ToolButton
            label={t('studio.zoomIn')}
            onClick={() => onZoomChange(clamp(zoom + 0.15, 0.5, 2.5))}
            disabled={!hasSource && !hasResult}
          >
            <ZoomIn size={13} aria-hidden="true" />
          </ToolButton>
          <ToolButton label={t('studio.fitToCanvas')} onClick={() => onZoomChange(1)} disabled={!hasSource && !hasResult}>
            <Scan size={13} aria-hidden="true" />
          </ToolButton>
          <span className="mx-1 hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
          <ToolButton
            label={isFullscreen ? t('studio.exitFullscreen') : t('studio.fullscreen')}
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={13} aria-hidden="true" /> : <Maximize2 size={13} aria-hidden="true" />}
          </ToolButton>
          <ToolButton
            label={current?.favorite ? t('studio.unfavorite') : t('studio.favorite')}
            onClick={onFavorite}
            disabled={!current || current.status !== 'completed' || favoriteBusy}
            active={current?.favorite}
          >
            <Heart size={13} fill={current?.favorite ? 'currentColor' : 'none'} aria-hidden="true" />
          </ToolButton>
          <ToolButton label={t('studio.download')} onClick={onDownload} disabled={!hasResult}>
            <Download size={13} aria-hidden="true" />
          </ToolButton>
          {onGenerate ? (
            <Button
              size="sm"
              onClick={onGenerate}
              disabled={!upload || isGenerating}
              className="ms-1 lg:hidden"
            >
              <Sparkles size={12} aria-hidden="true" />
              {hasResult ? regenerateLabel || t('studio.regenerate') : generateLabel || t('studio.generate')}
            </Button>
          ) : null}
        </div>
      </div>

      {pollError ? (
        <div className="border-b border-error/20 bg-error/5 px-3 py-2 text-[10px] leading-relaxed text-error">
          {t('studio.networkError')}
        </div>
      ) : null}

      <div className="relative flex min-h-[360px] flex-1 items-center justify-center overflow-auto p-4 lg:min-h-0 lg:p-8">
        {!hasSource && !hasResult ? (
          <div className="w-full max-w-md">
            <EmptyState
              icon={ImagePlus}
              eyebrow={emptyEyebrow || t('studio.workspace')}
              title={emptyTitle || t('studio.emptyTitle')}
              body={emptyBody || t('studio.emptyBody')}
              action={
                <Button onClick={onUpload} size="md">
                  {emptyCta || t('studio.emptyCta')}
                </Button>
              }
            />
          </div>
        ) : isGenerating ? (
          <div className="relative flex h-full w-full items-center justify-center">
            {hasSource ? (
              <SafeImage
                src={sourceUrl}
                alt=""
                className="max-h-[58vh] w-auto max-w-full object-contain opacity-25"
                aria-hidden="true"
              />
            ) : null}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/70 p-6 text-center">
              <GeometricLoader size={52} label={generatingLabel || t('studio.generating')} />
              <p className="font-display text-xl tracking-[-0.02em] text-ink">
                {generatingLabel || t('studio.generating')}
              </p>
              <p className="max-w-sm text-[11px] leading-relaxed text-secondary">{t('studio.generatingHint')}</p>
            </div>
          </div>
        ) : current?.status === 'failed' ? (
          <ErrorState
            title={t('studio.errorTitle')}
            body={current.error || t('studio.errorBody')}
            action={
              <Button onClick={onRetry} size="sm">
                {t('studio.retry')}
              </Button>
            }
            className="w-full max-w-md"
          />
        ) : mode === 'original' ? (
          <StageImage src={sourceUrl} alt={t('studio.original')} zoom={zoom} />
        ) : mode === 'compare' ? (
          <div className="grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2">
            <ComparePane label={t('studio.original')} src={sourceUrl} alt={t('studio.original')} />
            <ComparePane
              label={t('studio.result')}
              src={resultUrl}
              alt={current?.title || t('studio.result')}
            />
          </div>
        ) : mode === 'split' && hasResult ? (
          <ImageCompare
            beforeSrc={sourceUrl}
            afterSrc={resultUrl}
            beforeAlt={t('studio.original')}
            afterAlt={current?.title || t('studio.result')}
            beforeLabel={t('studio.original')}
            afterLabel={t('studio.result')}
            rangeLabel={t('studio.compareMode')}
            className="h-[54vh] max-h-[640px] w-full max-w-[560px]"
          />
        ) : hasResult ? (
          <StageImage src={resultUrl} alt={current?.title || t('studio.result')} zoom={zoom} />
        ) : hasSource ? (
          <div className="relative w-full max-w-lg">
            <SafeImage
              src={sourceUrl}
              alt={t('studio.source')}
              className="max-h-[56vh] w-auto max-w-full object-contain opacity-30"
            />
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <div className="max-w-sm border border-line bg-surface p-6 text-center shadow-float">
                <Badge variant="outline">{t('studio.sourceReady')}</Badge>
                <h3 className="mt-3 font-display text-2xl tracking-[-0.025em] text-ink">
                  {readyTitle || t('studio.emptyTitle')}
                </h3>
                <p className="mt-2 text-[11px] leading-relaxed text-secondary">
                  {readyBody || t('studio.readyBody')}
                </p>
                <Button onClick={onGenerate} className="mt-4" size="sm">
                  <Sparkles size={13} aria-hidden="true" />
                  {generateLabel || t('studio.generate')}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <StatusBar current={current} source={upload} meta={meta} />
    </div>
  )
}

function StageImage({ src, alt, zoom }) {
  return (
    <div className="flex max-h-full w-full items-center justify-center">
      <SafeImage
        src={src}
        alt={alt}
        className="max-h-[calc(100vh-290px)] w-auto max-w-full object-contain transition-transform duration-200 ease-editorial"
        style={{ transform: `scale(${zoom})` }}
      />
    </div>
  )
}

function ComparePane({ label, src, alt }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-secondary">{label}</span>
      </div>
      <div className="artwork-frame aspect-[4/5] bg-muted">
        {src ? (
          <SafeImage src={src} alt={alt} className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.12em] text-secondary">
            —
          </div>
        )}
      </div>
    </div>
  )
}

function ToolButton({ label, onClick, disabled, active, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        'flex h-7 w-7 items-center justify-center border transition-colors disabled:cursor-not-allowed disabled:opacity-30',
        active
          ? 'border-primary bg-primary text-white'
          : 'border-transparent text-secondary hover:border-line hover:bg-surface hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}
