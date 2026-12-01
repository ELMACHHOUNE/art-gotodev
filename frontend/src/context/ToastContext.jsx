import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) clearTimeout(timer)
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message, { type = 'info', duration = 4200, action } = {}) => {
      if (!message) return null
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
      setToasts((current) => [...current.slice(-3), { id, message, type, action }])
      const timer = setTimeout(() => dismissToast(id), duration)
      timers.current.set(id, timer)
      return id
    },
    [dismissToast],
  )

  useEffect(() => {
    const currentTimers = timers.current
    return () => {
      currentTimers.forEach((timer) => clearTimeout(timer))
      currentTimers.clear()
    }
  }, [])

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[10000] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[380px]"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = ICONS[toast.type] || Info
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto flex w-full items-start gap-3 border border-white/10 bg-ink px-4 py-3 text-white shadow-float"
                role="status"
              >
                <Icon
                  size={17}
                  className={
                    toast.type === 'success'
                      ? 'mt-0.5 shrink-0 text-[#7DD3A8]'
                      : toast.type === 'error'
                        ? 'mt-0.5 shrink-0 text-[#F97066]'
                        : 'mt-0.5 shrink-0 text-[#A5B4FC]'
                  }
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-relaxed text-white/90">{toast.message}</p>
                  {toast.action ? (
                    <button
                      type="button"
                      onClick={() => {
                        toast.action.onClick?.()
                        dismissToast(toast.id)
                      }}
                      className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                    >
                      {toast.action.label}
                    </button>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="mt-0.5 shrink-0 text-white/45 transition-colors hover:text-white"
                  aria-label="Dismiss notification"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
