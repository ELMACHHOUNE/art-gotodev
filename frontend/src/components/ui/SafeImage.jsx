import { useEffect, useState } from 'react'
import { cn } from '../../lib/utils'

export function SafeImage({ src, alt = '', className, fallbackClassName, ...props }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (!src || failed) {
    return (
      <div
        className={cn('flex items-center justify-center bg-muted', className, fallbackClassName)}
        role="img"
        aria-label={alt}
      >
        <img src="/brand/logo-symbol.svg" alt="" className="h-8 w-8 opacity-25" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      {...props}
    />
  )
}
