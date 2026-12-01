import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n, usePageMeta } from '../i18n/I18nProvider'
import { useMeta } from '../context/MetaContext'
import { useToast } from '../context/ToastContext'
import { downloadMediaUrl, endpoints, getApiError, resolveMediaUrl } from '../lib/api'
import { DEFAULT_SETTINGS, MAX_HISTORY } from '../lib/constants'
import {
  cn,
  downloadLink,
  isTypingTarget,
  readSession,
  validateImageFile,
  writeSession,
} from '../lib/utils'
import { useGenerationPolling } from '../hooks/useGenerationPolling'
import { useHistoryState } from '../hooks/useHistoryState'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { CanvasStage } from '../components/studio/CanvasStage'
import { HistoryPanel } from '../components/studio/HistoryPanel'
import { SettingsPanel } from '../components/studio/SettingsPanel'
import { SourcePanel } from '../components/studio/SourcePanel'
import { StylePicker } from '../components/studio/StylePicker'

const SESSION_KEY = 'gotodev-art-studio-session'

const MOBILE_TABS = [
  { id: 'source', labelKey: 'studio.mobileSource' },
  { id: 'styles', labelKey: 'studio.mobileStyles' },
  { id: 'settings', labelKey: 'studio.mobileSettings' },
  { id: 'canvas', labelKey: 'studio.mobileCanvas' },
]

export default function StudioPage() {
  const { t } = useI18n()
  const { styles, meta, maxUploadSizeMb } = useMeta()
  const { showToast } = useToast()
  const navigate = useNavigate()
  usePageMeta('meta.studioTitle', 'meta.studioDescription')

  const savedSession = useMemo(() => readSession(SESSION_KEY) || {}, [])
  const initialSettings = useMemo(
    () => ({ ...DEFAULT_SETTINGS, ...(savedSession.settings || {}) }),
    [savedSession],
  )

  const settingsHistory = useHistoryState({
    settings: initialSettings,
    prompt: savedSession.prompt || '',
  })
  const {
    value: draft,
    set: setDraft,
    setTransient,
    endTransient,
    undo: undoDraft,
    redo: redoDraft,
    reset: resetDraft,
    canUndo,
    canRedo,
  } = settingsHistory

  const [upload, setUpload] = useState(savedSession.upload || null)
  const [styleId, setStyleId] = useState(savedSession.styleId || '')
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
  const [resetOpen, setResetOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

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
      showToast(t('studio.saved'), {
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
      const prompt = draft.prompt.trim()
      const { data } = await endpoints.createGeneration({
        upload_id: upload.id,
        style_id: resolvedStyleId,
        mode: 'portrait',
        title: prompt.slice(0, 120),
        prompt,
        settings: { ...draft.settings },
      })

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
      endTransient()
    } catch (error) {
      showToast(getApiError(error, t), { type: 'error' })
    } finally {
      setSubmitting(false)
      generationLock.current = false
    }
  }, [current?.status, draft.prompt, draft.settings, endTransient, resolvedStyleId, showToast, t, upload])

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
    const raw = current?.title || historyEntry?.title || 'gotodev-art'
    const name =
      raw
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'gotodev-art'
    downloadLink(downloadMediaUrl(resultUrl), `${name}.png`)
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

  const handleUpdateSettings = useCallback(
    (patch) => {
      setDraft({
        settings: { ...draft.settings, ...patch },
        prompt: draft.prompt,
      })
    },
    [draft.prompt, draft.settings, setDraft],
  )

  const handlePromptChange = useCallback(
    (value) => {
      setTransient({ settings: draft.settings, prompt: value })
    },
    [draft.settings, setTransient],
  )

  const confirmReset = useCallback(() => {
    resetDraft({ settings: { ...DEFAULT_SETTINGS }, prompt: '' })
    setResetOpen(false)
  }, [resetDraft])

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
      prompt: draft.prompt,
      settings: draft.settings,
      currentId,
      history: history.slice(0, MAX_HISTORY),
      historyIndex,
      zoom,
      mode,
    })
  }, [
    upload,
    resolvedStyleId,
    draft.prompt,
    draft.settings,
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
      if (mod && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redoDraft()
        else undoDraft()
        return
      }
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
      if (event.key === '?') {
        event.preventDefault()
        setShortcutsOpen(true)
        return
      }
      if (event.key.toLowerCase() === 'f') {
        event.preventDefault()
        toggleFullscreen()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleGenerate, nextStudy, previousStudy, redoDraft, toggleFullscreen, undoDraft])

  const settingsPanelProps = {
    settings: draft.settings,
    prompt: draft.prompt,
    onPromptChange: handlePromptChange,
    onPromptBlur: endTransient,
    onSettingsChange: handleUpdateSettings,
    onReset: () => setResetOpen(true),
    onGenerate: handleGenerate,
    canGenerate,
    generating: isGenerating,
    hasResult: Boolean(resultUrl),
    meta,
    canUndo,
    canRedo,
    onUndo: undoDraft,
    onRedo: redoDraft,
    onShowShortcuts: () => setShortcutsOpen(true),
  }

  const shortcutRows = [
    { keys: ['Ctrl / ⌘', 'Enter'], label: t('studio.shortcutGenerate') },
    { keys: ['Ctrl / ⌘', 'Z'], label: t('studio.undo') },
    { keys: ['Ctrl / ⌘', 'Shift', 'Z'], label: t('studio.redo') },
    { keys: ['Alt', '← / →'], label: t('studio.shortcutHistory') },
    { keys: ['F'], label: t('studio.shortcutFullscreen') },
    { keys: ['?'], label: t('studio.shortcutHelp') },
  ]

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

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_340px]">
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
            <HistoryPanel items={history} activeId={currentId} onSelect={handleSelectHistory} />
          </div>

          <div className={cn('lg:hidden', mobileTab === 'settings' ? 'block' : 'hidden')}>
            <SettingsPanel {...settingsPanelProps} />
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
          />
        </main>

        <aside className="hidden min-h-0 overflow-y-auto border-s border-line bg-surface lg:block">
          <SettingsPanel {...settingsPanelProps} />
        </aside>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t('studio.settingsReset')}
        size="sm"
        closeLabel={t('common.close')}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              {t('common.close')}
            </Button>
            <Button onClick={confirmReset}>{t('studio.settingsReset')}</Button>
          </div>
        }
      >
        <p className="px-5 py-6 text-sm leading-relaxed text-secondary">{t('studio.resetConfirm')}</p>
      </Modal>

      <Modal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        title={t('studio.shortcutsTitle')}
        size="sm"
        closeLabel={t('common.close')}
        footer={
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setShortcutsOpen(false)}>
              {t('common.close')}
            </Button>
          </div>
        }
      >
        <ul className="divide-y divide-line">
          {shortcutRows.map((row) => (
            <li key={row.label} className="flex items-center justify-between gap-4 px-5 py-3">
              <span className="text-[12px] leading-snug text-ink">{row.label}</span>
              <span className="flex shrink-0 items-center gap-1">
                {row.keys.map((key) => (
                  <kbd
                    key={key}
                    className="border border-line bg-surface px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-secondary"
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  )
}
