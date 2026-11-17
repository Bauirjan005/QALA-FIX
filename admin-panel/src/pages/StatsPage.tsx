import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import StatusBadge from '../components/StatusBadge'
import { ApiError, api } from '../services/api'
import { REPORT_STATUSES } from '../types'
import type { StatsResponse } from '../types'

interface Props {
  onUnauthorized: () => void
}

function formatPercent(value: number): string {
  return (
    value.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' %'
  )
}

function share(count: number, total: number): number {
  return total === 0 ? 0 : (count * 100) / total
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: '12px 20px', minWidth: 150 }}>
      <div style={{ color: '#777', fontSize: 13 }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 'bold' }}>{value}</div>
    </div>
  )
}

function Bar({ percent }: { percent: number }) {
  const width = Math.min(100, Math.max(0, percent))
  return (
    <div style={{ background: '#eee', borderRadius: 4, height: 10, width: '100%' }}>
      <div style={{ width: `${width}%`, background: '#1976d2', height: '100%', borderRadius: 4 }} />
    </div>
  )
}

function Row({
  label,
  count,
  percent,
  dim = false,
}: {
  label: ReactNode
  count: number
  percent: number
  dim?: boolean
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '220px 50px 70px 1fr',
        gap: 8,
        alignItems: 'center',
        padding: '4px 0',
        opacity: dim ? 0.55 : 1,
      }}
    >
      <div>{label}</div>
      <div style={{ textAlign: 'right' }}>{count}</div>
      <div style={{ textAlign: 'right', color: '#555' }}>{formatPercent(percent)}</div>
      <Bar percent={percent} />
    </div>
  )
}

export function StatsView({ stats }: { stats: StatsResponse }) {
  const total = stats.total
  const categories = Object.entries(stats.byCategory).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'),
  )

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        <Card title="Всего обращений" value={String(total)} />
        <Card title="Новых" value={String(stats.byStatus.NEW ?? 0)} />
        <Card title="Решено" value={String(stats.resolved)} />
        <Card title="Доля решённых" value={formatPercent(stats.resolvedPercent)} />
      </div>

      {total === 0 && <p>Обращений пока нет.</p>}

      <h3>По статусам</h3>
      {REPORT_STATUSES.map((status) => {
        const count = stats.byStatus[status] ?? 0
        return (
          <Row
            key={status}
            label={<StatusBadge status={status} />}
            count={count}
            percent={share(count, total)}
          />
        )
      })}

      <h3>По категориям</h3>
      {categories.map(([name, count]) => (
        <Row key={name} label={name} count={count} percent={share(count, total)} dim={count === 0} />
      ))}
    </div>
  )
}

export default function StatsPage({ onUnauthorized }: Props) {
  const [stats, setStats] = useState<StatsResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    api
      .stats()
      .then((data) => {
        if (cancelled) return
        setStats(data)
        setUpdatedAt(new Date())
      })
      .catch((e) => {
        if (cancelled) return
        if (e instanceof ApiError && e.status === 401) onUnauthorized()
        else if (e instanceof ApiError && e.status === 403) setError('Нет прав для просмотра статистики')
        else setError('Не удалось загрузить статистику')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return (
    <section>
      <h2>Статистика</h2>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {!stats && loading && <p>Загрузка...</p>}
      {stats && <StatsView stats={stats} />}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 24 }}>
        <button onClick={() => setReloadKey((key) => key + 1)} disabled={loading}>
          {loading ? 'Загрузка...' : 'Обновить'}
        </button>
        {updatedAt && (
          <span style={{ color: '#777', fontSize: 12 }}>
            Обновлено: {updatedAt.toLocaleTimeString('ru-RU')}
          </span>
        )}
      </div>
    </section>
  )
}