import { useState } from 'react'
import TabBar from '../components/TabBar'
import CategoriesPage from './CategoriesPage'
import ReportDetailPage from './ReportDetailPage'
import ReportsPage from './ReportsPage'
import StatsPage from './StatsPage'
import type { User } from '../types'

type TabId = 'reports' | 'stats' | 'categories'

const TABS: { id: TabId; label: string }[] = [
  { id: 'reports', label: 'Обращения' },
  { id: 'stats', label: 'Статистика' },
  { id: 'categories', label: 'Категории' },
]

interface Props {
  user: User
  onLogout: () => void
}

export default function HomePage({ user, onLogout }: Props) {
  const [tab, setTab] = useState<TabId>('reports')
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // При любой смене вкладки открытая карточка закрывается и показывается список.
  function changeTab(next: TabId) {
    setSelectedId(null)
    setTab(next)
  }

  return (
    <main style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>QalaFix: панель администратора</h1>
        <div>
          Вы вошли как <strong>{user.fullName ?? user.email}</strong>{' '}
          <button onClick={onLogout}>Выйти</button>
        </div>
      </header>

      <TabBar tabs={TABS} active={tab} onChange={changeTab} />

      {tab === 'stats' ? (
        <StatsPage onUnauthorized={onLogout} />
      ) : tab === 'categories' ? (
        <CategoriesPage onUnauthorized={onLogout} />
      ) : selectedId === null ? (
        <ReportsPage onOpen={setSelectedId} onUnauthorized={onLogout} />
      ) : (
        <ReportDetailPage id={selectedId} onBack={() => setSelectedId(null)} onUnauthorized={onLogout} />
      )}
    </main>
  )
}