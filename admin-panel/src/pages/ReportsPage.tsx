import { useEffect, useState } from 'react'
import StatusBadge from '../components/StatusBadge'
import { ApiError, api } from '../services/api'
import { REPORT_STATUSES, STATUS_LABELS } from '../types'
import type { AdminCategory, Report, ReportFilters } from '../types'

interface Props {
  onOpen: (id: number) => void
  onUnauthorized: () => void
}

export default function ReportsPage({ onOpen, onUnauthorized }: Props) {
  const [reports, setReports] = useState<Report[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [filters, setFilters] = useState<ReportFilters>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Категории загружаются один раз при открытии страницы.
  useEffect(() => {
    api
      .adminCategories()
      .then(setCategories)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) onUnauthorized()
      })
  }, [])

  // Список загружается заново при каждом изменении фильтров.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    api
      .reports(filters)
      .then((data) => {
        if (!cancelled) setReports(data)
      })
      .catch((e) => {
        if (cancelled) return
        if (e instanceof ApiError && e.status === 401) onUnauthorized()
        else if (e instanceof ApiError && e.status === 400) setError('Проверьте значения фильтров')
        else setError('Не удалось загрузить список обращений')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [filters])

  function update(field: keyof ReportFilters, value: string) {
    setFilters((previous) => ({ ...previous, [field]: value }))
  }

  const cell = { borderBottom: '1px solid #ddd', padding: '6px 10px', textAlign: 'left' as const }

  return (
    <section>
      <h2>Обращения</h2>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <label>
          Категория{' '}
          <select value={filters.categoryId ?? ''} onChange={(e) => update('categoryId', e.target.value)}>
            <option value="">Все</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.active ? '' : ' (выключена)'}
              </option>
            ))}
          </select>
        </label>
        <label>
          Статус{' '}
          <select value={filters.status ?? ''} onChange={(e) => update('status', e.target.value)}>
            <option value="">Все</option>
            {REPORT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label>
          С <input type="date" value={filters.from ?? ''} onChange={(e) => update('from', e.target.value)} />
        </label>
        <label>
          По <input type="date" value={filters.to ?? ''} onChange={(e) => update('to', e.target.value)} />
        </label>
        <button onClick={() => setFilters({})}>Сбросить</button>
      </div>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {loading && <p>Загрузка...</p>}
      {!loading && !error && reports.length === 0 && <p>Обращений не найдено.</p>}

      {reports.length > 0 && (
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th style={cell}>№</th>
              <th style={cell}>Заголовок</th>
              <th style={cell}>Категория</th>
              <th style={cell}>Статус</th>
              <th style={cell}>Голоса</th>
              <th style={cell}>Автор</th>
              <th style={cell}>Создано</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td style={cell}>{r.id}</td>
                <td style={cell}>
                  <button
                    onClick={() => onOpen(r.id)}
                    style={{ background: 'none', border: 'none', color: '#1976d2', cursor: 'pointer', padding: 0, font: 'inherit' }}
                  >
                    {r.title}
                  </button>
                </td>
                <td style={cell}>{r.categoryName}</td>
                <td style={cell}>
                  <StatusBadge status={r.status} />
                </td>
                <td style={cell}>{r.votes}</td>
                <td style={cell}>{r.authorName ?? '—'}</td>
                <td style={cell}>{new Date(r.createdAt).toLocaleString('ru-RU')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}