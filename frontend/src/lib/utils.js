export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return null
  if (ms < 1000) return `${Math.round(ms)} ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)} s`
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.round((ms % 60000) / 1000)
  return `${minutes}m ${seconds}s`
}

export function truncate(value, max = 80) {
  if (!value) return ''
  const text = String(value).trim()
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).trimEnd()}…`
}

export function sameSnapshot(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function loadImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve({ width: image.naturalWidth, height: image.naturalHeight })
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('IMAGE_DECODE_FAILED'))
    }
    image.src = url
  })
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function validateImageFile(file, maxMegabytes = 10) {
  if (!file) return { valid: false, code: 'missing' }
  if (!ACCEPTED_TYPES.includes(file.type)) return { valid: false, code: 'format' }
  if (file.size > maxMegabytes * 1024 * 1024) return { valid: false, code: 'size' }
  if (file.size < 1024) return { valid: false, code: 'empty' }
  return { valid: true }
}

export function isImageFile(file) {
  return Boolean(file && ACCEPTED_TYPES.includes(file.type))
}

export function downloadLink(url, filename) {
  if (!url) return
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.rel = 'noopener'
  if (filename) anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}

export function mediaAspect(width, height, fallback = 4 / 5) {
  if (!width || !height) return fallback
  return width / height
}

export function shortHash(value, length = 6) {
  if (!value) return ''
  return String(value).slice(0, length)
}

export function readSession(key, fallback = null) {
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeSession(key, value) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage may be unavailable */
  }
}

export function removeSession(key) {
  try {
    window.sessionStorage.removeItem(key)
  } catch {
    /* storage may be unavailable */
  }
}

export function isTypingTarget(target) {
  if (!target) return false
  const tag = target.tagName?.toLowerCase()
  return Boolean(
    tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable,
  )
}

export function translateOr(t, key, fallback) {
  const value = t(key)
  return value === key ? fallback : value
}

