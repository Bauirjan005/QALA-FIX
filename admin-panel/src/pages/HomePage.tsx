import { useState } from 'react'
import ReportDetailPage from './ReportDetailPage'
import ReportsPage from './ReportsPage'
import type { User } from '../types'

interface Props {
  user: User
  onLogout: () => void
}

export default function HomePage({ user, onLogout }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  return (
    <main style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>QalaFix: панель администратора</h1>
        <div>
          Вы вошли как <strong>{user.fullName ?? user.email}</strong>{' '}
          <button onClick={onLogout}>Выйти</button>
        </div>
      </header>

      {selectedId === null ? (
        <ReportsPage onOpen={setSelectedId} onUnauthorized={onLogout} />
      ) : (
        <ReportDetailPage id={selectedId} onBack={() => setSelectedId(null)} onUnauthorized={onLogout} />
      )}
    </main>
  )
}