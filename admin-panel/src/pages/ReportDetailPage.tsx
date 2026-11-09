import { useEffect, useState } from 'react'
import StatusBadge from '../components/StatusBadge'
import StatusChanger from '../components/StatusChanger'
import { ApiError, api } from '../services/api'
import type { Report, ReportComment } from '../types'
import CommentForm from '../components/CommentForm'

interface Props {
  id: number
  onBack: () => void
  onUnauthorized: () => void
}

export default function ReportDetailPage({ id, onBack, onUnauthorized }: Props) {
  const [report, setReport] = useState<Report | null>(null)
  const [comments, setComments] = useState<ReportComment[]>([])
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    let url: string | null = null

    async function load() {
      try {
        const [loadedReport, loadedComments] = await Promise.all([api.report(id), api.comments(id)])
        if (cancelled) return
        setReport(loadedReport)
        setComments(loadedComments)

        if (loadedReport.hasPhoto) {
          const blob = await api.photo(id)
          if (cancelled) return
          url = URL.createObjectURL(blob)
          setPhotoUrl(url)
        }
      } catch (e) {
        if (cancelled) return
        if (e instanceof ApiError && e.status === 401) onUnauthorized()
        else if (e instanceof ApiError && e.status === 404) setError('Обращение не найдено')
        else setError('Не удалось загрузить обращение')
      }
    }

    load()
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [id])

  if (error) {
    return (
      <section>
        <button onClick={onBack}>← Назад к списку</button>
        <p style={{ color: 'crimson' }}>{error}</p>
      </section>
    )
  }

  if (!report) {
    return <p>Загрузка...</p>
  }

  const mapUrl = `https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=17/${report.latitude}/${report.longitude}`

  return (
    <section>
      <button onClick={onBack}>← Назад к списку</button>
      <h2>
        №{report.id}. {report.title} <StatusBadge status={report.status} />
      </h2>
      <p style={{ whiteSpace: 'pre-wrap' }}>{report.description}</p>

      <StatusChanger
        reportId={report.id}
        current={report.status}
        onChanged={setReport}
        onUnauthorized={onUnauthorized}
      />

      <ul style={{ lineHeight: 1.8 }}>
        <li>Категория: {report.categoryName}</li>
        <li>Автор: {report.authorName ?? '—'}</li>
        <li>Голосов: {report.votes}</li>
        <li>Создано: {new Date(report.createdAt).toLocaleString('ru-RU')}</li>
        <li>
          Координаты: {report.latitude}, {report.longitude}{' '}
          <a href={mapUrl} target="_blank" rel="noreferrer">
            открыть на карте
          </a>
        </li>
      </ul>

      {photoUrl && (
        <div>
          <h3>Фото</h3>
          <img src={photoUrl} alt="Фото обращения" style={{ maxWidth: 480, maxHeight: 360, border: '1px solid #ccc' }} />
        </div>
      )}

      <h3>Комментарии ({comments.length})</h3>
      {comments.length === 0 && <p>Комментариев пока нет.</p>}
      {comments.map((c) => (
        <div key={c.id} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
          <strong>{c.authorName ?? '—'}</strong> ({c.authorRole === 'ADMIN' ? 'администратор' : 'житель'}){' '}
          <span style={{ color: '#777' }}>{new Date(c.createdAt).toLocaleString('ru-RU')}</span>
          {c.internal && (
            <span style={{ marginLeft: 8, background: '#ffe0b2', padding: '1px 8px', borderRadius: 10, fontSize: 12 }}>
              служебный
            </span>
          )}
          <div style={{ whiteSpace: 'pre-wrap' }}>{c.text}</div>
        </div>
      ))}
            <CommentForm
        reportId={report.id}
        onAdded={(comment) => setComments((previous) => [...previous, comment])}
        onUnauthorized={onUnauthorized}
      />
    </section>
  )
}