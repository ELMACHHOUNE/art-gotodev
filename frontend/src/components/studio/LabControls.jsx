import { Grid2X2, Info, Loader2, Sparkles } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import {
  CHARACTER_EXPRESSIONS,
  CHARACTER_POSES,
  CHARACTER_VIEWS,
} from '../../lib/constants'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field, SelectField, Toggle } from '../ui/Field'

export function LabControls({
  name,
  view,
  pose,
  expression,
  contactSheet,
  onNameChange,
  onViewChange,
  onPoseChange,
  onExpressionChange,
  onContactSheetChange,
  onGenerate,
  canGenerate,
  generating,
  meta,
}) {
  const { t } = useI18n()
  const providerKey =
    meta?.provider === 'meta'
      ? 'studio.providerMeta'
      : meta?.provider === 'gemini'
        ? 'studio.providerGemini'
        : meta?.provider === 'openrouter'
          ? 'studio.providerOpenRouter'
          : meta?.provider === 'openai'
            ? 'studio.providerOpenAI'
            : meta?.provider === 'kie'
              ? 'studio.providerKie'
              : 'studio.providerLocal'

  return (
    <div className="flex min-h-full flex-col p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="label-mono">{t('lab.workspace')}</p>
        <Badge variant={meta?.ai_configured ? 'primary' : 'outline'}>
          {t(providerKey)}
        </Badge>
      </div>

      <div className="mt-4 space-y-4">
        <Field label={t('studio.characterName')}>
          <input
            type="text"
            value={name}
            maxLength={80}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder={t('studio.project')}
            className="input-field"
          />
        </Field>

        <div>
          <p className="font-mono text-[10px] uppercase leading-tight tracking-[0.15em] text-secondary">
            {t('lab.view')}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {CHARACTER_VIEWS.map((item) => {
              const active = item.id === view
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onViewChange(item.id)}
                  aria-pressed={active}
                  className={cn(
                    'border p-2 text-start transition-colors',
                    active
                      ? 'border-primary bg-primary/5'
                      : 'border-line bg-surface hover:border-ink/30 hover:bg-background',
                    item.id === 'expressions' && 'col-span-2',
                  )}
                >
                  <span className="block text-[11px] font-medium leading-tight text-ink">
                    {t(item.labelKey)}
                  </span>
                  <span className="mt-1 block text-[9px] leading-snug text-secondary">
                    {t(item.descriptionKey)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <SelectField
          label={t('lab.pose')}
          value={pose}
          onChange={onPoseChange}
          options={CHARACTER_POSES}
        />

        <SelectField
          label={t('lab.expression')}
          value={expression}
          onChange={onExpressionChange}
          options={CHARACTER_EXPRESSIONS}
        />

        <div className="border border-line bg-surface p-3">
          <div className="flex items-start gap-2.5">
            <Grid2X2 size={15} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <Toggle
                label={t('lab.contactSheet')}
                checked={contactSheet}
                onChange={onContactSheetChange}
              />
              <p className="mt-1.5 text-[9px] leading-relaxed text-secondary">
                {t('lab.contactSheetHint')}
              </p>
            </div>
          </div>
        </div>

        <div className="border border-warning/25 bg-warning/5 p-3">
          <div className="flex gap-2">
            <Info size={13} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
            <p className="text-[10px] leading-relaxed text-secondary">{t('lab.disclaimer')}</p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 mt-6 border-t border-line bg-background px-4 pb-4 pt-4">
        <Button onClick={onGenerate} disabled={!canGenerate || generating} className="w-full" size="md">
          {generating ? (
            <>
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              {t('lab.generating')}
            </>
          ) : (
            <>
              <Sparkles size={14} aria-hidden="true" />
              {contactSheet ? t('lab.generateSheet') : t('lab.generate')}
            </>
          )}
        </Button>
        <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
          {t('studio.session')}
        </p>
      </div>
    </div>
  )
}
