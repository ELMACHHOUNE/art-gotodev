import { useRef, useState } from 'react'
import { UploadCloud, X } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { resolveMediaUrl } from '../../lib/api'
import { cn, formatBytes } from '../../lib/utils'
import { Button } from '../ui/Button'
import { SafeImage } from '../ui/SafeImage'

export function SourcePanel({ upload, uploading, progress, error, maxSize, onFile, onRemove, inputRef: externalInputRef }) {
  const { t } = useI18n()
  const localInputRef = useRef(null)
  const inputRef = externalInputRef || localInputRef
  const [dragOver, setDragOver] = useState(false)

  const openPicker = () => inputRef.current?.click()

  const handleFiles = (files) => {
    const file = files?.[0]
    if (file) onFile(file)
  }

  return (
    <section className="border-b border-line p-4" aria-labelledby="source-panel-title">
      <div className="flex items-center justify-between gap-2">
        <p id="source-panel-title" className="label-mono">
          {t('studio.source')}
        </p>
        {upload ? (
          <button
            type="button"
            onClick={openPicker}
            className="font-mono text-[9px] uppercase tracking-[0.14em] text-secondary underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          >
            {t('studio.replace')}
          </button>
        ) : null}
      </div>

      {upload ? (
        <div className="mt-3">
          <div className="aspect-square overflow-hidden border border-line bg-muted">
            <SafeImage
              src={resolveMediaUrl(upload.media?.url)}
              alt={t('studio.source')}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-secondary">
            <span>
              {upload.media?.width} × {upload.media?.height}
            </span>
            <span>{formatBytes(upload.media?.size_bytes)}</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={openPicker} className="flex-1">
              {t('studio.replace')}
            </Button>
            <button
              type="button"
              onClick={onRemove}
              className="flex h-8 w-8 items-center justify-center border border-line bg-surface text-secondary transition-colors hover:border-error hover:text-error"
              aria-label={t('studio.remove')}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragOver(false)
            handleFiles(event.dataTransfer.files)
          }}
          className={cn(
            'mt-3 flex flex-col items-center border border-dashed px-4 py-7 text-center transition-colors',
            dragOver ? 'border-primary bg-primary/5' : 'border-line bg-surface',
          )}
        >
          <UploadCloud size={22} strokeWidth={1.5} className="text-secondary" aria-hidden="true" />
          <p className="mt-3 text-ui-sm text-ink">{t('studio.drop')}</p>
          <p className="mt-1 text-[10px] leading-relaxed text-secondary">
            {t('studio.formats', { size: maxSize })}
          </p>
          <Button variant="outline" size="sm" onClick={openPicker} className="mt-4">
            {t('studio.browse')}
          </Button>
        </div>
      )}

      {uploading ? (
        <div className="mt-3">
          <div className="h-0.5 w-full bg-muted">
            <div
              className="h-full bg-primary transition-[width] duration-200"
              style={{ width: `${Math.max(4, progress)}%` }}
            />
          </div>
          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-secondary">{progress}%</p>
        </div>
      ) : null}

      {error ? <p className="mt-2 text-[11px] leading-relaxed text-error">{error}</p> : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          handleFiles(event.target.files)
          event.target.value = ''
        }}
      />
    </section>
  )
}
