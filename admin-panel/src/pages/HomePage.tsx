import type { User } from '../types'

interface Props {
  user: User
  onLogout: () => void
}

export default function HomePage({ user, onLogout }: Props) {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>QalaFix: панель администратора</h1>
        <div>
          Вы вошли как <strong>{user.fullName ?? user.email}</strong>{' '}
          <button onClick={onLogout}>Выйти</button>
        </div>
      </header>
      <p>Здесь появится список обращений.</p>
    </main>
  )
}