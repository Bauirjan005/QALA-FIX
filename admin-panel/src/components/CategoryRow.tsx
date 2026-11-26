import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ApiError, api } from '../services/api'
import type { AdminCategory } from '../types'

export const MAX_NAME_LENGTH = 100

export function categoryErrorText(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 400) return 'Название обязательно, до 100 символов'
    if (e.status === 403) return 'Нет прав для управления категориями'
    if (e.status === 404) return 'Категория не найдена, обновите список'
    if (e.status === 409) return 'Категория с таким названием уже существует'
  }
  return 'Не удалось сохранить'
}

interface Props {
  category: AdminCategory
  otherNames: string[]
  onChanged: (category: AdminCategory) => void
  onUnauthorized: () => void
}

interface Message {
  kind: 'ok' | 'error'
  text: string
}

const cell = {
  borderBottom: '1px solid #ddd',
  padding: '6px 10px',
  textAlign: 'left' as const,
  verticalAlign: 'top' as const,
}

export default function CategoryRow({ category, otherNames, onChanged, onUnauthorized }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(category.name)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  const trimmed = draft.trim()
  const tooLong = trimmed.length > MAX_NAME_LENGTH
  const duplicate = otherNames.some((name) => name.toLowerCase() === trimmed.toLowerCase())
  const unchanged = trimmed === category.name
  const canSave = !saving && trimmed.length > 0 && !tooLong && !duplicate && !unchanged

  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onUnauthorized()
    else setMessage({ kind: 'error', text: categoryErrorText(e) })
  }

  function startEdit() {
    setDraft(category.name)
    setMessage(null)
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setMessage(null)
  }

  async function saveName() {
    if (!canSave) return
    setSaving(true)
    setMessage(null)
    try {
      const updated = await api.updateCategory(category.id, { name: trimmed })
      onChanged(updated)
      setEditing(false)
      setMessage({ kind: 'ok', text: 'Название изменено' })
    } catch (e) {
      fail(e)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive() {
    const next = !category.active
    if (!next) {
      const confirmed = window.confirm(
        `Выключить категорию «${category.name}»? Жители перестанут её видеть и не смогут создавать в ней обращения. Старые обращения не изменятся.`,
      )
      if (!confirmed) return
    }

    setSaving(true)
    setMessage(null)
    try {
      const updated = await api.updateCategory(category.id, { active: next })
      onChanged(updated)
      setMessage({ kind: 'ok', text: next ? 'Категория включена' : 'Категория выключена' })
    } catch (e) {
      fail(e)
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      saveName()
    } else if (event.key === 'Escape') {
      cancelEdit()
    }
  }

  return (
    <tr style={{ opacity: category.active ? 1 : 0.55 }}>
      <td style={cell}>{category.id}</td>
      <td style={cell}>
        {editing ? (
          <div>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={saving}
              autoFocus
              style={{ width: '100%', maxWidth: 320, padding: 4, boxSizing: 'border-box' }}
            />
            {duplicate && <div style={{ color: 'crimson', fontSize: 12 }}>Такая категория уже есть</div>}
            {tooLong && (
              <div style={{ color: 'crimson', fontSize: 12 }}>
                Не длиннее {MAX_NAME_LENGTH} символов (сейчас {trimmed.length})
              </div>
            )}
          </div>
        ) : (
          category.name
        )}
      </td>
      <td style={cell}>{category.active ? 'Активна' : 'Выключена'}</td>
      <td style={cell}>
        {editing ? (
          <>
            <button onClick={saveName} disabled={!canSave}>
              {saving ? 'Сохраняем...' : 'Сохранить'}
            </button>{' '}
            <button onClick={cancelEdit} disabled={saving}>
              Отмена
            </button>
          </>
        ) : (
          <>
            <button onClick={startEdit} disabled={saving}>
              Переименовать
            </button>{' '}
            <button onClick={toggleActive} disabled={saving}>
              {category.active ? 'Выключить' : 'Включить'}
            </button>
          </>
        )}
        {message && (
          <span style={{ marginLeft: 12, color: message.kind === 'ok' ? 'seagreen' : 'crimson' }}>
            {message.text}
          </span>
        )}
      </td>
    </tr>
  )
}