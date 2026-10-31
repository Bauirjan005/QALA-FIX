import { useEffect, useState } from 'react'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import { api, clearToken, getToken } from './services/api'
import type { User } from './types'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!getToken()) {
      setChecking(false)
      return
    }
    api
      .me()
      .then((me) => {
        if (me.role === 'ADMIN') {
          setUser(me)
        } else {
          clearToken()
        }
      })
      .catch(() => clearToken())
      .finally(() => setChecking(false))
  }, [])

  function handleLogout() {
    clearToken()
    setUser(null)
  }

  if (checking) {
    return <p style={{ fontFamily: 'sans-serif', padding: 24 }}>Загрузка...</p>
  }

  return user ? (
    <HomePage user={user} onLogout={handleLogout} />
  ) : (
    <LoginPage onLoggedIn={setUser} />
  )
}