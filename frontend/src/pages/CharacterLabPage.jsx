import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n, usePageMeta } from '../i18n/I18nProvider'
import { useMeta } from '../context/MetaContext'
import { useToast } from '../context/ToastContext'
import { downloadMediaUrl, endpoints, getApiError, resolveMediaUrl } from '../lib/api'
import { DEFAULT_CHARACTER, DEFAULT_SETTINGS, MAX_HISTORY } from '../lib/constants'
import {
  cn,
  downloadLink,
  isTypingTarget,
  readSession,
  validateImageFile,
  writeSession,
} from '../lib/utils'
import { useGenerationPolling } from '../hooks/useGenerationPolling'
import { CanvasStage } from '../components/studio/CanvasStage'
import { HistoryPanel } from '../components/studio/HistoryPanel'
import { LabControls } from '../components/studio/LabControls'
import { SourcePanel } from '../components/studio/SourcePanel'
import { StylePicker } from '../components/studio/StylePicker'

const SESSION_KEY = 'gotodev-art-lab-session'

const MOBILE_TABS = [
  { id: 'source', labelKey: 'studio.mobileSource' },
  { id: 'styles', labelKey: 'studio.mobileStyles' },
  { id: 'controls', labelKey: 'lab.controls' },
  { id: 'canvas', labelKey: 'studio.mobileCanvas' },
]

export default function CharacterLabPage() {
  const { t } = useI18n()
  const { styles, meta, maxUploadSizeMb } = useMeta()
  const { showToast } = useToast()
  const navigate = useNavigate()
  usePageMeta('meta.labTitle', 'meta.labDescription')

  const savedSession = useMemo(() => readSession(SESSION_KEY) || {}, [])

  const [upload, setUpload] = useState(savedSession.upload || null)
  const [styleId, setStyleId] = useState(savedSession.styleId || '')
  const [name, setName] = useState(savedSession.name || '')
  const [view, setView] = useState(savedSession.view || DEFAULT_CHARACTER.view)
  const [pose, setPose] = useState(savedSession.pose || DEFAULT_CHARACTER.pose)
  const [expression, setExpression] = useState(savedSession.expression || 'calm and composed')
  const [contactSheet, setContactSheet] = useState(Boolean(savedSession.contactSheet))
  const [currentId, setCurrentId] = useState(savedSession.currentId || null)
  const [history, setHistory] = useState(() =>
    Array.isArray(savedSession.history) ? savedSession.history.slice(0, MAX_HISTORY) : [],
  )
  const [historyIndex, setHistoryIndex] = useState(() => {
    if (Number.isInteger(savedSession.historyIndex)) return savedSession.historyIndex
    return Array.isArray(savedSession.history) && savedSession.history.length ? 0 : -1
  })
  const [zoom, setZoom] = useState(typeof savedSession.zoom === 'number' ? savedSession.zoom : 1)
  const [mode, setMode] = useState(savedSession.mode || 'original')
  const [mobileTab, setMobileTab] = useState('source')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadError, setUploadError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [favoriteBusy, setFavoriteBusy] = useState(false)

  const stageRef = useRef(null)
  const fileInputRef = useRef(null)
  const generationLock = useRef(false)

  const resolvedStyleId = styles.some((style) => style.id === styleId)
    ? styleId
    : styles[0]?.id || 'three-dimensional'

  const historyEntry = historyIndex >= 0 ? history[historyIndex] : null

  const handleComplete = useCallback(
    (data) => {
      setHistory((items) =>
        items.map((item) =>
          item.id === data.id
            ? {
                ...item,
                thumb: data.result?.url || item.thumb,
                title: data.title || item.title,
                favorite: Boolean(data.favorite),
              }
            : item,
        ),
      )
      setMode('result')
      showToast(t('studio.characterSaved'), {
        type: 'success',
        action: { label: t('studio.openGallery'), onClick: () => navigate('/gallery') },
      })
    },
    [navigate, showToast, t],
  )

  const handleFail = useCallback(
    (data) => {
      showToast(data?.error || t('studio.errorBody'), { type: 'error' })
    },
    [showToast, t],
  )

  const {
    generation: current,
    setGeneration: setCurrent,
    error: pollError,
  } = useGenerationPolling(currentId, { onComplete: handleComplete, onFail: handleFail })

  const sourceUrl = resolveMediaUrl(upload?.media?.url)
  const resultUrl = resolveMediaUrl(current?.result?.url || historyEntry?.thumb)
  const isGenerating =
    submitting || current?.status === 'queued' || current?.status === 'processing'
  const canGenerate = Boolean(upload) && !isGenerating

  const handleFile = useCallback(
    async (file) => {
      const validation = validateImageFile(file, maxUploadSizeMb)
      if (!validation.valid) {
        const messages = {
          format: t('studio.invalidFormat'),
          size: t('studio.tooLarge', { size: maxUploadSizeMb }),
          empty: t('studio.tooSmall'),
          missing: t('studio.sourceRequired'),
        }
        setUploadError(messages[validation.code] || t('studio.uploadError'))
        return
      }

      setUploading(true)
      setProgress(0)
      setUploadError(null)

      try {
        const { data } = await endpoints.upload(file, (value) => setProgress(value))
        setUpload(data)
        setCurrentId(null)
        setHistory([])
        setHistoryIndex(-1)
        setMode('original')
        setProgress(100)
        showToast(t('studio.uploadSuccess'), { type: 'success' })
      } catch (error) {
        setUploadError(getApiError(error, t))
      } finally {
        setUploading(false)
      }
    },
    [maxUploadSizeMb, showToast, t],
  )

  const handleRemove = useCallback(() => {
    const uploadId = upload?.id
    setUpload(null)
    setCurrentId(null)
    setHistory([])
    setHistoryIndex(-1)
    setMode('original')
    setUploadError(null)
    setProgress(0)
    if (uploadId) endpoints.deleteUpload(uploadId).catch(() => {})
  }, [upload])

  const handleGenerate = useCallback(async () => {
    if (!upload || generationLock.current) return
    if (current?.status === 'queued' || current?.status === 'processing') return

    generationLock.current = true
    setSubmitting(true)

    try {
      const payload = {
        upload_id: upload.id,
        style_id: resolvedStyleId,
        mode: 'character',
        title: name.trim().slice(0, 120) || t('studio.project'),
        prompt: '',
        settings: { ...DEFAULT_SETTINGS },
        character: { view, pose, contact_sheet: contactSheet },
      }

      const { data } = contactSheet
        ? await endpoints.generateContactSheet(payload)
        : await endpoints.generateCharacter(payload)

      setCurrentId(data.id)
      setHistory((items) =>
        [
          {
            id: data.id,
            title: data.title,
            styleId: data.style_id,
            createdAt: data.created_at,
            thumb: null,
            favorite: false,
          },
          ...items,
        ].slice(0, MAX_HISTORY),
      )
      setHistoryIndex(0)
      setMode('result')
    } catch (error) {
      showToast(getApiError(error, t), { type: 'error' })
    } finally {
      setSubmitting(false)
      generationLock.current = false
    }
  }, [
    contactSheet,
    current?.status,
    name,
    pose,
    resolvedStyleId,
    showToast,
    t,
    upload,
    view,
  ])

  const handleFavorite = useCallback(async () => {
    if (!current || current.status !== 'completed' || favoriteBusy) return
    setFavoriteBusy(true)
    try {
      const { data } = await endpoints.toggleFavorite(current.id)
      setCurrent((value) => (value ? { ...value, favorite: data.favorite } : value))
      setHistory((items) =>
        items.map((item) =>
          item.id === current.id ? { ...item, favorite: data.favorite } : item,
        ),
      )
    } catch (error) {
      showToast(getApiError(error, t), { type: 'error' })
    } finally {
      setFavoriteBusy(false)
    }
  }, [current, favoriteBusy, setCurrent, showToast, t])

  const handleDownload = useCallback(() => {
    if (!resultUrl) return
    const raw = current?.title || historyEntry?.title || 'gotodev-art-character'
    const slug =
      raw
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'gotodev-art-character'
    downloadLink(downloadMediaUrl(resultUrl), `${slug}.png`)
  }, [current?.title, historyEntry?.title, resultUrl])

  const handleSelectHistory = useCallback(
    (id) => {
      const index = history.findIndex((item) => item.id === id)
      if (index < 0) return
      setHistoryIndex(index)
      setCurrentId(id)
      setMode('result')
    },
    [history],
  )

  const previousStudy = useCallback(() => {
    if (historyIndex < 0 || historyIndex >= history.length - 1) return
    const next = historyIndex + 1
    setHistoryIndex(next)
    setCurrentId(history[next].id)
    setMode('result')
  }, [history, historyIndex])

  const nextStudy = useCallback(() => {
    if (historyIndex <= 0) return
    const next = historyIndex - 1
    setHistoryIndex(next)
    setCurrentId(history[next].id)
    setMode('result')
  }, [history, historyIndex])

  const toggleFullscreen = useCallback(async () => {
    const node = stageRef.current
    if (!node) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await node.requestFullscreen()
    } catch {
      setIsFullscreen((value) => !value)
    }
  }, [])

  const openUpload = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
      setMobileTab('source')
    }
    fileInputRef.current?.click()
  }, [])

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    writeSession(SESSION_KEY, {
      upload,
      styleId: resolvedStyleId,
      name,
      view,
      pose,
      expression,
      contactSheet,
      currentId,
      history: history.slice(0, MAX_HISTORY),
      historyIndex,
      zoom,
      mode,
    })
  }, [
    upload,
    resolvedStyleId,
    name,
    view,
    pose,
    expression,
    contactSheet,
    currentId,
    history,
    historyIndex,
    zoom,
    mode,
  ])

  useEffect(() => {
    const onKeyDown = (event) => {
      const mod = event.metaKey || event.ctrlKey
      if (mod && event.key === 'Enter') {
        event.preventDefault()
        handleGenerate()
        return
      }
      if (isTypingTarget(event.target)) return
      if (event.altKey && event.key === 'ArrowLeft') {
        event.preventDefault()
        previousStudy()
        return
      }
      if (event.altKey && event.key === 'ArrowRight') {
        event.preventDefault()
        nextStudy()
        return
      }
      if (event.key.toLowerCase() === 'f') {
        event.preventDefault()
        toggleFullscreen()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleGenerate, nextStudy, previousStudy, toggleFullscreen])

  const labControlsProps = {
    name,
    view,
    pose,
    expression,
    contactSheet,
    onNameChange: setName,
    onViewChange: setView,
    onPoseChange: setPose,
    onExpressionChange: setExpression,
    onContactSheetChange: setContactSheet,
    onGenerate: handleGenerate,
    canGenerate,
    generating: isGenerating,
    meta,
  }

  const generateLabel = contactSheet ? t('lab.generateSheet') : t('lab.generate')

  return (
    <div className="mx-auto flex w-full max-w-[1720px] flex-col border-x border-line bg-surface lg:h-[calc(100vh-72px)]">
      <div className="grid grid-cols-4 border-b border-line bg-background lg:hidden">
        {MOBILE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            aria-pressed={mobileTab === tab.id}
            className={cn(
              'border-e border-line px-1 py-2.5 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors last:border-e-0',
              mobileTab === tab.id ? 'bg-ink text-white' : 'text-secondary hover:bg-muted hover:text-ink',
            )}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_360px]">
        <aside
          className={cn(
            'min-h-0 overflow-y-auto border-e border-line bg-surface lg:block',
            mobileTab === 'canvas' ? 'hidden' : 'block',
          )}
        >
          <div className={cn('lg:block', mobileTab === 'source' ? 'block' : 'hidden')}>
            <SourcePanel
              upload={upload}
              uploading={uploading}
              progress={progress}
              error={uploadError}
              maxSize={maxUploadSizeMb}
              onFile={handleFile}
              onRemove={handleRemove}
              inputRef={fileInputRef}
            />
          </div>

          <div className={cn('lg:block', mobileTab === 'styles' ? 'block' : 'hidden')}>
            <StylePicker styles={styles} value={resolvedStyleId} onChange={setStyleId} />
            <HistoryPanel
              items={history}
              activeId={currentId}
              onSelect={handleSelectHistory}
              title={t('lab.galleryTitle')}
            />
          </div>

          <div className={cn('lg:hidden', mobileTab === 'controls' ? 'block' : 'hidden')}>
            <LabControls {...labControlsProps} />
          </div>
        </aside>

        <main
          className={cn(
            'min-h-0 flex-col lg:flex',
            mobileTab === 'canvas' ? 'flex' : 'hidden',
          )}
        >
          <CanvasStage
            upload={upload}
            current={current}
            sourceUrl={sourceUrl}
            resultUrl={resultUrl}
            mode={mode}
            onModeChange={setMode}
            zoom={zoom}
            onZoomChange={setZoom}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            onDownload={handleDownload}
            onFavorite={handleFavorite}
            favoriteBusy={favoriteBusy}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            onRetry={handleGenerate}
            onUpload={openUpload}
            stageRef={stageRef}
            pollError={pollError}
            meta={meta}
            emptyEyebrow={t('lab.label')}
            emptyTitle={t('lab.emptyTitle')}
            emptyBody={t('lab.emptyBody')}
            emptyCta={t('studio.emptyCta')}
            readyTitle={t('lab.emptyTitle')}
            readyBody={t('lab.emptyBody')}
            generateLabel={generateLabel}
            regenerateLabel={generateLabel}
            generatingLabel={t('lab.generating')}
          />
        </main>

        <aside className="hidden min-h-0 overflow-y-auto border-s border-line bg-surface lg:block">
          <LabControls {...labControlsProps} />
        </aside>
      </div>
    </div>
  )
}
