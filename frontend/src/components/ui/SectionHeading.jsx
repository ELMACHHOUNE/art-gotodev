import { cn } from '../../lib/utils'
import { Reveal } from './Reveal'

export function SectionHeading({
  label,
  title,
  intro,
  action,
  className,
  titleClassName,
  introClassName,
  align = 'start',
  id,
  inverted = false,
}) {
  const centered = align === 'center'

  return (
    <div className={cn('grid gap-6 md:grid-cols-12 md:gap-8', className)}>
      <div className={cn('md:col-span-8', centered && 'md:col-span-10 md:col-start-2 text-center')}>
        {label ? (
          <Reveal>
            <div className={cn('mb-5 flex items-center gap-3', centered && 'justify-center')}>
              <span className={cn('h-px w-8', inverted ? 'bg-white/20' : 'bg-ink/25')} aria-hidden="true" />
              <span
                className={cn(
                  'label-mono',
                  inverted && 'text-white/40',
                )}
              >
                {label}
              </span>
            </div>
          </Reveal>
        ) : null}
        <Reveal delay={0.04}>
          <h2
            id={id}
            className={cn(
              'text-balance text-h2',
              inverted ? 'text-white' : 'text-ink',
              titleClassName,
            )}
          >
            {title}
          </h2>
        </Reveal>
        {intro ? (
          <Reveal delay={0.09}>
            <p
              className={cn(
                'mt-5 max-w-measure text-body',
                inverted ? 'text-white/55' : 'text-secondary',
                centered && 'mx-auto',
                introClassName,
              )}
            >
              {intro}
            </p>
          </Reveal>
        ) : null}
      </div>
      {action ? (
        <Reveal delay={0.12} className="flex items-end md:col-span-4 md:justify-end">
          {action}
        </Reveal>
      ) : null}
    </div>
  )
}
