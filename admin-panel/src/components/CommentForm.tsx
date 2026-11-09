import { useState } from 'react'
import type { FormEvent } from 'react'
import { ApiError, api } from '../services/api'
import type { ReportComment } from '../types'

const MAX_LENGTH = 2000

interface Props {
  reportId: number
  onAdded: (comment: ReportComment) => void
  onUnauthorized: () => void
}

interface Message {
  kind: 'ok' | 'error'
  text: string
}

export default function CommentForm({ reportId, onAdded, onUnauthorized }: Props) {
  const [text, setText] = useState('')
  const [internal, setInternal] = useState(false)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  // Сервер тоже обрезает пробелы по краям, поэтому длину считаем без них.
  const trimmed = text.trim()
  const tooLong = trimmed.length > MAX_LENGTH
  const canSend = trimmed.length > 0 && !tooLong && !sending

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSend) return

    setSending(true)
    setMessage(null)
    try {
      const created = await api.addComment(reportId, trimmed, internal)
      onAdded(created)
      setText('')
      setInternal(false)
      setMessage({ kind: 'ok', text: 'Комментарий добавлен' })
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onUnauthorized()
      } else if (e instanceof ApiError && e.status === 400) {
        setMessage({ kind: 'error', text: 'Комментарий не принят: проверьте текст (до 2000 символов)' })
      } else if (e instanceof ApiError && e.status === 403) {
        setMessage({ kind: 'error', text: 'Недостаточно прав для служебного комментария' })
      } else if (e instanceof ApiError && e.status === 404) {
        setMessage({ kind: 'error', text: 'Обращение не найдено' })
      } else {
        setMessage({ kind: 'error', text: 'Не удалось добавить комментарий' })
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
      <h3>Добавить комментарий</h3>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setMessage(null)
        }}
        rows={4}
        disabled={sending}
        placeholder="Текст комментария"
        style={{ display: 'block', width: '100%', maxWidth: 560, padding: 8, boxSizing: 'border-box' }}
      />
      <div style={{ margin: '6px 0', fontSize: 12, color: tooLong ? 'crimson' : '#777' }}>
        {trimmed.length} / {MAX_LENGTH}
      </div>
      <label style={{ display: 'block', marginBottom: 8 }}>
        <input
          type="checkbox"
          checked={internal}
          disabled={sending}
          onChange={(e) => setInternal(e.target.checked)}
        />{' '}
        Служебный комментарий (виден только администраторам)
      </label>
      <button type="submit" disabled={!canSend}>
        {sending ? 'Отправляем...' : 'Добавить'}
      </button>
      {message && (
        <span style={{ marginLeft: 12, color: message.kind === 'ok' ? 'seagreen' : 'crimson' }}>
          {message.text}
        </span>
      )}
    </form>
  )
}