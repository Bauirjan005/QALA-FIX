import { useState } from 'react'
import type { FormEvent } from 'react'
import { ApiError, api, clearToken, saveToken } from '../services/api'
import type { User } from '../types'

interface Props {
  onLoggedIn: (user: User) => void
}

export default function LoginPage({ onLoggedIn }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { token } = await api.login(email.trim(), password)
      saveToken(token)
      const me = await api.me()
      if (me.role !== 'ADMIN') {
        clearToken()
        setError('У этой учётной записи нет прав администратора')
        return
      }
      onLoggedIn(me)
    } catch (e) {
      clearToken()
      if (e instanceof ApiError && e.status === 401) {
        setError('Неверный email или пароль')
      } else {
        setError('Не удалось связаться с сервером')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ fontFamily: 'sans-serif', maxWidth: 360, margin: '80px auto', padding: 24 }}>
      <h1>QalaFix</h1>
      <p>Вход в панель администратора</p>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
            style={{ display: 'block', width: '100%', marginBottom: 12, padding: 8 }}
          />
        </label>
        <label>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            style={{ display: 'block', width: '100%', marginBottom: 12, padding: 8 }}
          />
        </label>
        {error && <p style={{ color: 'crimson' }}>{error}</p>}
        <button type="submit" disabled={loading} style={{ padding: '8px 16px' }}>
          {loading ? 'Входим...' : 'Войти'}
        </button>
      </form>
    </main>
  )
}