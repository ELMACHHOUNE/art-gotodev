import { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { SafeImage } from '../ui/SafeImage'

export function ImageCompare({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel,
  afterLabel,
  rangeLabel,
  className,
}) {
  const [position, setPosition] = useState(50)

  if (!beforeSrc || !afterSrc) return null

  return (
    <div
      className={cn('relative select-none overflow-hidden border border-line bg-muted', className)}
      dir="ltr"
    >
      <SafeImage
        src={afterSrc}
        alt={afterAlt}
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        aria-hidden="true"
      >
        <SafeImage
          src={beforeSrc}
          alt=""
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
        <Badge variant="solid">{beforeLabel}</Badge>
        <Badge variant="inverted">{afterLabel}</Badge>
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(23,23,23,0.08)]"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-ink text-white">
          <MoveHorizontal size={16} aria-hidden="true" />
        </div>
      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="compare-range absolute inset-0 h-full w-full opacity-0"
        aria-label={rangeLabel}
        aria-valuetext={`${position}%`}
      />
    </div>
  )
}
