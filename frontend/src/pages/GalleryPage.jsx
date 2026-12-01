import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Image, RefreshCw, Search, Sparkles } from 'lucide-react'
import { useI18n, usePageMeta } from '../i18n/I18nProvider'
import { useMeta } from '../context/MetaContext'
import { useToast } from '../context/ToastContext'
import { downloadMediaUrl, endpoints, getApiError } from '../lib/api'
import { DEMO_WORKS } from '../lib/constants'
import { downloadLink, translateOr } from '../lib/utils'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { ArtworkCard } from '../components/gallery/ArtworkCard'
import { ArtworkViewer } from '../components/gallery/ArtworkViewer'
import { Badge } from '../components/ui/Badge'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/EmptyState'
import { SafeImage } from '../components/ui/SafeImage'
import { SectionHeading } from '../components/ui/SectionHeading'

const ACTIVE = new Set(['queued', 'processing'])

export default function GalleryPage() {
  const { t, formatNumber } = useI18n()
  const { styles } = useMeta()
  const { showToast } = useToast()
  usePageMeta('meta.galleryTitle', 'meta.galleryDescription')

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')
  const [styleFilter, setStyleFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const debouncedSearch = useDebouncedValue(search, 220)

  const load = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true)
      else setLoading(true)
      setError(null)
      try {
        const { data } = await endpoints.listGenerations({ limit: 120 })
        setItems(data.items || [])
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [],
  )

  useEffect(() => {
    load(false)
  }, [load])

  const hasActive = useMemo(() => items.some((item) => ACTIVE.has(item.status)), [items])

  useEffect(() => {
    if (!hasActive) return undefined
    const timer = setInterval(() => load(true), 3000)
    return () => clearInterval(timer)
  }, [hasActive, load])

  const favoritesCount = useMemo(() => items.filter((item) => item.favorite).length, [items])

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return items.filter((item) => {
      if (filter === 'favorites' && !item.favorite) return false
      if (styleFilter !== 'all' && item.style_id !== styleFilter) return false
      if (query) {
        const haystack = `${item.title} ${item.style_name} ${item.prompt}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [items, filter, styleFilter, debouncedSearch])

  const selectedItem = useMemo(() => items.find((item) => item.id === selectedId) || null, [items, selectedId])
  const selectedIndex = useMemo(
    () => (selectedId ? filtered.findIndex((item) => item.id === selectedId) : -1),
    [filtered, selectedId],
  )

  const handleFavorite = async (item) => {
    setBusyId(item.id)
    try {
      const { data } = await endpoints.toggleFavorite(item.id)
      setItems((current) =>
        current.map((entry) => (entry.id === item.id ? { ...entry, favorite: data.favorite } : entry)),
      )
    } catch (err) {
      showToast(getApiError(err, t), { type: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  const handleDownload = (item) => {
    if (!item.result?.url) return
    downloadLink(downloadMediaUrl(item.result.url), `gotodev-art-${item.id}.png`)
  }

  const handleDelete = async (item) => {
    setBusyId(item.id)
    try {
      await endpoints.deleteGeneration(item.id)
      setItems((current) => current.filter((entry) => entry.id !== item.id))
      setSelectedId(null)
      showToast(t('gallery.delete'), { type: 'success' })
    } catch (err) {
      showToast(getApiError(err, t), { type: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  const clearFilters = () => {
    setFilter('all')
    setStyleFilter('all')
    setSearch('')
  }

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-editorial py-12 lg:py-16">
          <SectionHeading
            label={t('gallery.label')}
            title={t('gallery.title')}
            intro={t('gallery.intro')}
            action={
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{t('gallery.count', { count: formatNumber(filtered.length) })}</Badge>
                <button
                  type="button"
                  onClick={() => load(true)}
                  disabled={refreshing}
                  className="flex h-8 w-8 items-center justify-center border border-line bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white disabled:opacity-50"
                  aria-label={t('common.retry')}
                >
                  <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
                </button>
              </div>
            }
          />

          <div className="mt-8 flex flex-col gap-3 border-y border-line py-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-1" role="group" aria-label={t('gallery.filter')}>
              <FilterButton active={filter === 'all'} onClick={() => setFilter('all')} count={items.length}>
                {t('gallery.all')}
              </FilterButton>
              <FilterButton
                active={filter === 'favorites'}
                onClick={() => setFilter('favorites')}
                count={favoritesCount}
              >
                {t('gallery.favorites')}
              </FilterButton>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-secondary"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t('gallery.search')}
                  className="input-field ps-9 sm:w-56"
                  aria-label={t('gallery.search')}
                />
              </div>
              <select
                value={styleFilter}
                onChange={(event) => setStyleFilter(event.target.value)}
                className="input-field sm:w-48"
                aria-label={t('gallery.style')}
              >
                <option value="all">
                  {t('gallery.style')} — {t('gallery.all')}
                </option>
                {styles.map((style) => (
                  <option key={style.id} value={style.id}>
                    {translateOr(t, `styleNames.${style.id}`, style.name)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial py-10 lg:py-14">
        {error && !items.length ? (
          <ErrorState
            title={t('common.apiOffline')}
            body={t('common.apiOfflineBody')}
            action={
              <button
                type="button"
                onClick={() => load(false)}
                className="border border-ink bg-ink px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-ink/85"
              >
                {t('common.retry')}
              </button>
            }
          />
        ) : loading && !items.length ? (
          <LoadingState label={t('common.loading')} />
        ) : filtered.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => (
              <ArtworkCard
                key={item.id}
                item={item}
                onOpen={(entry) => setSelectedId(entry.id)}
                onFavorite={handleFavorite}
                onDownload={handleDownload}
                busy={busyId === item.id}
              />
            ))}
          </div>
        ) : items.length ? (
          <EmptyState
            icon={Search}
            eyebrow={t('gallery.filter')}
            title={t('gallery.noResults')}
            body={t('gallery.intro')}
            action={
              <button
                type="button"
                onClick={clearFilters}
                className="border border-ink bg-ink px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-ink/85"
              >
                {t('gallery.clear')}
              </button>
            }
          />
        ) : (
          <EmptyState
            icon={Sparkles}
            eyebrow={t('gallery.label')}
            title={t('gallery.emptyTitle')}
            body={t('gallery.emptyBody')}
            action={
              <ButtonLink to="/studio" size="md">
                {t('gallery.emptyCta')}
                <ArrowUpRight size={14} aria-hidden="true" />
              </ButtonLink>
            }
          />
        )}

        <div className="mt-20 border-t border-line pt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-mono">{t('gallery.demoTitle')}</p>
              <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-secondary">{t('gallery.demoNote')}</p>
            </div>
            <ButtonLink to="/studio" variant="outline" size="sm">
              {t('nav.enterStudio')}
              <ArrowUpRight size={13} aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {DEMO_WORKS.map((work) => (
              <Link key={work.id} to={`/studio?style=${work.styleId}`} className="group block">
                <div className="aspect-[4/5] overflow-hidden border border-line bg-muted">
                  <SafeImage
                    src={work.image}
                    alt={t(work.titleKey)}
                    className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.035]"
                  />
                </div>
                <p className="mt-2 truncate font-display text-sm tracking-[-0.01em] text-ink">
                  {t(work.titleKey)}
                </p>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary">
                  {t('works.demo')}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10 flex items-center gap-2 text-secondary">
          <Image size={13} strokeWidth={1.5} aria-hidden="true" />
          <p className="text-[11px] leading-relaxed">{t('gallery.sessionNote')}</p>
        </div>
      </section>

      <ArtworkViewer
        open={Boolean(selectedItem)}
        item={selectedItem}
        onClose={() => setSelectedId(null)}
        onFavorite={handleFavorite}
        onDelete={handleDelete}
        onDownload={handleDownload}
        onPrev={() => {
          if (selectedIndex > 0) setSelectedId(filtered[selectedIndex - 1].id)
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filtered.length - 1) {
            setSelectedId(filtered[selectedIndex + 1].id)
          }
        }}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        busy={busyId === selectedItem?.id}
      />
    </div>
  )
}

function FilterButton({ active, onClick, count, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        active
          ? 'flex items-center gap-2 bg-ink px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white'
          : 'flex items-center gap-2 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary transition-colors hover:text-ink'
      }
    >
      {children}
      <span className={active ? 'text-white/50' : 'text-secondary/60'}>{count}</span>
    </button>
  )
}
