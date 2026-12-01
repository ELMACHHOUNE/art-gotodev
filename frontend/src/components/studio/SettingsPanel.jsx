import { Info, Keyboard, Loader2, Redo2, RotateCcw, Sparkles, Undo2 } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import {
  ASPECT_OPTIONS,
  BACKGROUND_OPTIONS,
  CLOTHING_OPTIONS,
  COLOR_OPTIONS,
  COMPOSITION_OPTIONS,
  DETAIL_OPTIONS,
  EXPRESSION_OPTIONS,
} from '../../lib/constants'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field, SegmentedControl, SelectField, Toggle } from '../ui/Field'

export function SettingsPanel({
  settings,
  prompt,
  onPromptChange,
  onPromptBlur,
  onSettingsChange,
  onReset,
  onGenerate,
  canGenerate,
  generating,
  hasResult,
  meta,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onShowShortcuts,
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

  const aspectOptions = ASPECT_OPTIONS.map((option) => ({
    value: option.value,
    label: t(option.labelKey),
  }))

  const detailOptions = DETAIL_OPTIONS.map((option) => ({
    value: option.value,
    labelKey: option.labelKey,
  }))

  return (
    <div className="flex min-h-full flex-col p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="label-mono">{t('studio.settings')}</p>
        <div className="flex items-center gap-1.5">
          <Badge variant={meta?.ai_configured ? 'primary' : 'outline'}>
            {t(providerKey)}
          </Badge>
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="flex h-6 w-6 items-center justify-center text-secondary transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={t('studio.undo')}
          >
            <Undo2 size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="flex h-6 w-6 items-center justify-center text-secondary transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={t('studio.redo')}
          >
            <Redo2 size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onReset}
            className="flex h-6 w-6 items-center justify-center text-secondary transition-colors hover:text-ink"
            aria-label={t('studio.settingsReset')}
          >
            <RotateCcw size={11} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onShowShortcuts}
            className="flex h-6 w-6 items-center justify-center text-secondary transition-colors hover:text-ink"
            aria-label={t('studio.shortcutHelp')}
          >
            <Keyboard size={12} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        <Field
          label={t('studio.prompt')}
          action={
            <span className="font-mono text-[9px] tracking-[0.1em] text-secondary/70">{prompt.length}/1000</span>
          }
        >
          <textarea
            value={prompt}
            maxLength={1000}
            rows={3}
            onChange={(event) => onPromptChange(event.target.value)}
            onBlur={onPromptBlur}
            placeholder={t('studio.promptPlaceholder')}
            className="input-field resize-none text-[13px] leading-relaxed"
          />
        </Field>

        <SelectField
          label={t('studio.clothing')}
          value={settings.clothing}
          onChange={(value) => onSettingsChange({ clothing: value })}
          options={CLOTHING_OPTIONS}
        />

        <SelectField
          label={t('studio.expression')}
          value={settings.expression}
          onChange={(value) => onSettingsChange({ expression: value })}
          options={EXPRESSION_OPTIONS}
        />

        <SelectField
          label={t('studio.background')}
          value={settings.background}
          onChange={(value) => onSettingsChange({ background: value })}
          options={BACKGROUND_OPTIONS}
        />

        <SelectField
          label={t('studio.colors')}
          value={settings.colors}
          onChange={(value) => onSettingsChange({ colors: value })}
          options={COLOR_OPTIONS}
        />

        <SelectField
          label={t('studio.composition')}
          value={settings.composition}
          onChange={(value) => onSettingsChange({ composition: value })}
          options={COMPOSITION_OPTIONS}
        />

        <SegmentedControl
          label={t('studio.detail')}
          value={settings.detail}
          onChange={(value) => onSettingsChange({ detail: value })}
          options={detailOptions}
        />

        <SegmentedControl
          label={t('studio.aspect')}
          value={settings.aspect_ratio}
          onChange={(value) => onSettingsChange({ aspect_ratio: value })}
          options={aspectOptions}
        />

        <div className="space-y-2">
          <Toggle
            label={t('studio.preserve')}
            checked={settings.preserve_face}
            onChange={(value) => onSettingsChange({ preserve_face: value })}
          />
          <Toggle
            label={t('studio.removeBg')}
            checked={settings.remove_background}
            onChange={(value) => onSettingsChange({ remove_background: value })}
          />
        </div>

        {meta?.provider_note ? (
          <div className="border border-warning/25 bg-warning/5 p-3">
            <div className="flex gap-2">
              <Info size={13} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
              <p className="text-[10px] leading-relaxed text-secondary">{meta.provider_note}</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="sticky bottom-0 -mx-4 mt-6 border-t border-line bg-background px-4 pb-4 pt-4">
        <Button onClick={onGenerate} disabled={!canGenerate || generating} className="w-full" size="md">
          {generating ? (
            <>
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              {t('studio.generating')}
            </>
          ) : (
            <>
              <Sparkles size={14} aria-hidden="true" />
              {hasResult ? t('studio.regenerate') : t('studio.generate')}
            </>
          )}
        </Button>
        <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
          <span className="hidden sm:inline">{t('studio.generateShortcut')}</span>
          <span>{t('studio.session')}</span>
        </div>
      </div>
    </div>
  )
}
