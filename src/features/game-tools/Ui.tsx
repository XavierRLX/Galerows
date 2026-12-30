import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import { Button } from '../../components/ui/Button'
export function Frame({
  state,
  children,
}: {
  state: { ready: boolean; error: boolean; reset: () => void }
  children: ReactNode
}) {
  const { t } = useTranslation('kit')
  if (!state.ready) return <progress />
  return (
    <>
      {state.error && <p role="alert">{t('storage')}</p>}
      {children}
      <details className="manage">
        <summary>{t('data')}</summary>
        <Button
          variant="danger"
          onClick={() => {
            if (confirm(t('eraseConfirm'))) state.reset()
          }}
        >
          {t('erase')}
        </Button>
      </details>
    </>
  )
}
export function Field({
  label,
  value,
  onChange,
  numeric = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  numeric?: boolean
}) {
  return (
    <label>
      {label}
      <input
        inputMode={numeric ? 'decimal' : 'text'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
export function Check({
  label,
  value,
  set,
}: {
  label: string
  value: boolean
  set: (value: boolean) => void
}) {
  return (
    <label className="line">
      <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  )
}
export function History({ items }: { items: string[] }) {
  const { t } = useTranslation('kit')
  return items.length ? (
    <details>
      <summary>
        {t('history')} · {items.length}
      </summary>
      <ol>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>
    </details>
  ) : null
}
export function Feedback({
  data,
  patch,
}: {
  data: { sound: boolean; haptic: boolean }
  patch: (v: Partial<{ sound: boolean; haptic: boolean }>) => void
}) {
  const { t } = useTranslation('kit')
  return (
    <div className="line">
      <Check label={t('sound')} value={data.sound} set={(sound) => patch({ sound })} />
      <Check label={t('haptic')} value={data.haptic} set={(haptic) => patch({ haptic })} />
    </div>
  )
}
