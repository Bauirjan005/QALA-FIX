import { useEffect, useState } from 'react'
import { ApiError, api } from '../services/api'
import { REPORT_STATUSES, STATUS_LABELS } from '../types'
import type { Report, ReportStatus } from '../types'

interface Props {
  reportId: number
  current: ReportStatus
  onChanged: (report: Report) => void
  onUnauthorized: () => void
}

interface Message {
  kind: 'ok' | 'error'
  text: string
}

const CONFIRM_STATUSES: ReportStatus[] = ['RESOLVED', 'REJECTED']

export default function StatusChanger({ reportId, current, onChanged, onUnauthorized }: Props) {
  const [selected, setSelected] = useState<ReportStatus>(current)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  // Если статус обновился снаружи, выбор синхронизируется с ним.
  useEffect(() => {
    setSelected(current)
  }, [current])

  async function handleSave() {
    if (selected === current) return

    if (CONFIRM_STATUSES.includes(selected)) {
      const confirmed = window.confirm(
        `Изменить статус обращения на «${STATUS_LABELS[selected]}»?`,
      )
      if (!confirmed) {
        setSelected(current)
        return
      }
    }

    setSaving(true)
    setMessage(null)
    try {
      const updated = await api.changeStatus(reportId, selected)
      onChanged(updated)
      setMessage({ kind: 'ok', text: 'Статус изменён' })
    } catch (e) {
      setSelected(current)
      if (e instanceof ApiError && e.status === 401) {
        onUnauthorized()
      } else if (e instanceof ApiError && e.status === 403) {
        setMessage({ kind: 'error', text: 'Недостаточно прав для смены статуса' })
      } else if (e instanceof ApiError && e.status === 404) {
        setMessage({ kind: 'error', text: 'Обращение не найдено' })
      } else if (e instanceof ApiError && e.status === 400) {
        setMessage({ kind: 'error', text: 'Недопустимый статус' })
      } else {
        setMessage({ kind: 'error', text: 'Не удалось сохранить статус' })
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ margin: '16px 0', padding: 12, border: '1px solid #ddd', borderRadius: 8 }}>
      <strong>Статус</strong>{' '}
      <select
        value={selected}
        disabled={saving}
        onChange={(e) => {
          setSelected(e.target.value as ReportStatus)
          setMessage(null)
        }}
      >
        {REPORT_STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>{' '}
      <button onClick={handleSave} disabled={saving || selected === current}>
        {saving ? 'Сохраняем...' : 'Сохранить'}
      </button>
      {message && (
        <span style={{ marginLeft: 12, color: message.kind === 'ok' ? 'seagreen' : 'crimson' }}>
          {message.text}
        </span>
      )}
    </div>
  )
}