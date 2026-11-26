import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import CategoryRow, { MAX_NAME_LENGTH, categoryErrorText } from '../components/CategoryRow'
import { ApiError, api } from '../services/api'
import type { AdminCategory } from '../types'

interface Props {
  onUnauthorized: () => void
}

interface Message {
  kind: 'ok' | 'error'
  text: string
}

const headCell = {
  borderBottom: '2px solid #ddd',
  padding: '6px 10px',
  textAlign: 'left' as const,
}

export default function CategoriesPage({ onUnauthorized }: Props) {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createMessage, setCreateMessage] = useState<Message | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    api
      .adminCategories()
      .then((data) => {
        if (!cancelled) setCategories(data)
      })
      .catch((e) => {
        if (cancelled) return
        if (e instanceof ApiError && e.status === 401) onUnauthorized()
        else setError('Не удалось загрузить категории')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Сначала активные, потом выключенные; внутри групп по алфавиту.
  const sorted = [...categories].sort(
    (a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, 'ru'),
  )
  const activeCount = categories.filter((c) => c.active).length

  const trimmedNew = newName.trim()
  const newTooLong = trimmedNew.length > MAX_NAME_LENGTH
  const newDuplicate = categories.some((c) => c.name.toLowerCase() === trimmedNew.toLowerCase())
  const canCreate = trimmedNew.length > 0 && !newTooLong && !newDuplicate && !creating

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canCreate) return

    setCreating(true)
    setCreateMessage(null)
    try {
      const created = await api.createCategory(trimmedNew)
      setCategories((previous) => [...previous, created])
      setNewName('')
      setCreateMessage({ kind: 'ok', text: 'Категория добавлена' })
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onUnauthorized()
      else setCreateMessage({ kind: 'error', text: categoryErrorText(e) })
    } finally {
      setCreating(false)
    }
  }

  function handleChanged(updated: AdminCategory) {
    setCategories((previous) => previous.map((c) => (c.id === updated.id ? updated : c)))
  }

  return (
    <section>
      <h2>Категории</h2>

      <form onSubmit={handleCreate} style={{ marginBottom: 20 }}>
        <label>
          Новая категория{' '}
          <input
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value)
              setCreateMessage(null)
            }}
            placeholder="Название (до 100 символов)"
            disabled={creating}
            style={{ width: 280, padding: 4 }}
          />
        </label>{' '}
        <button type="submit" disabled={!canCreate}>
          {creating ? 'Добавляем...' : 'Добавить'}
        </button>
        {trimmedNew.length > 0 && newDuplicate && (
          <span style={{ marginLeft: 12, color: 'crimson' }}>Такая категория уже есть</span>
        )}
        {newTooLong && (
          <span style={{ marginLeft: 12, color: 'crimson' }}>
            Не длиннее {MAX_NAME_LENGTH} символов (сейчас {trimmedNew.length})
          </span>
        )}
        {createMessage && (
          <span style={{ marginLeft: 12, color: createMessage.kind === 'ok' ? 'seagreen' : 'crimson' }}>
            {createMessage.text}
          </span>
        )}
      </form>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {loading && categories.length === 0 && <p>Загрузка...</p>}
      {!loading && !error && categories.length === 0 && <p>Категорий пока нет.</p>}

      {categories.length > 0 && (
        <>
          <p style={{ color: '#555' }}>
            Всего категорий: {categories.length}, активных: {activeCount}
          </p>
          <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 820 }}>
            <thead>
              <tr>
                <th style={headCell}>№</th>
                <th style={headCell}>Название</th>
                <th style={headCell}>Состояние</th>
                <th style={headCell}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((category) => (
                <CategoryRow
                  key={category.id}
                  category={category}
                  otherNames={categories.filter((c) => c.id !== category.id).map((c) => c.name)}
                  onChanged={handleChanged}
                  onUnauthorized={onUnauthorized}
                />
              ))}
            </tbody>
          </table>
        </>
      )}

      <div style={{ marginTop: 24 }}>
        <button onClick={() => setReloadKey((key) => key + 1)} disabled={loading}>
          {loading ? 'Загрузка...' : 'Обновить'}
        </button>
      </div>
    </section>
  )
}