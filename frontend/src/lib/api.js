import axios from 'axios'

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '')

export const API_BASE_URL = RAW_BASE

export const API_ORIGIN = /^https?:\/\//i.test(RAW_BASE) ? new URL(RAW_BASE).origin : ''

const api = axios.create({
  baseURL: RAW_BASE,
  withCredentials: true,
  timeout: 120000,
  headers: { Accept: 'application/json' },
})

export function resolveMediaUrl(url) {
  if (!url) return ''
  if (/^(https?:|data:|blob:)/i.test(url)) return url
  if (url.startsWith('/api/') && API_ORIGIN) return `${API_ORIGIN}${url}`
  return url
}

export function downloadMediaUrl(url) {
  const resolved = resolveMediaUrl(url)
  if (!resolved) return ''
  return `${resolved}${resolved.includes('?') ? '&' : '?'}download=true`
}

export function isOfflineError(error) {
  return !error?.response
}

export function getApiError(error, t) {
  if (!error) return t('common.error')
  if (error.code === 'ERR_CANCELED') return ''
  if (!error.response) {
    return t('common.apiOfflineBody')
  }
  const detail = error.response.data?.detail
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail) && detail.length) {
    return detail
      .map((item) => item?.msg || item?.message || String(item))
      .filter(Boolean)
      .join(' ')
  }
  return error.message || t('common.error')
}

export const endpoints = {
  health: () => api.get('/health'),
  meta: () => api.get('/meta'),
  styles: () => api.get('/styles'),
  upload: (file, onProgress) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/uploads', form, {
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return
        onProgress(Math.round((event.loaded / event.total) * 100))
      },
    })
  },
  deleteUpload: (uploadId) => api.delete(`/uploads/${uploadId}`),
  createGeneration: (payload) => api.post('/generations', payload),
  listGenerations: ({ styleId, favorite, search, mode, limit = 120 } = {}) =>
    api.get('/generations', {
      params: {
        ...(styleId ? { style_id: styleId } : {}),
        ...(favorite === true ? { favorite: true } : {}),
        ...(search ? { search } : {}),
        ...(mode ? { mode } : {}),
        limit,
      },
    }),
  getGeneration: (generationId) => api.get(`/generations/${generationId}`),
  toggleFavorite: (generationId) => api.post(`/generations/${generationId}/favorite`),
  deleteGeneration: (generationId) => api.delete(`/generations/${generationId}`),
  characterOptions: () => api.get('/characters/options'),
  generateCharacter: (payload) => api.post('/characters/generations', payload),
  generateContactSheet: (payload) => api.post('/characters/contact-sheets', payload),
}

export default api
