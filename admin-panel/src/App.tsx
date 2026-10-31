import { useEffect, useState } from 'react'

export default function App() {
  const [status, setStatus] = useState<string>('проверяю...')

  useEffect(() => {
    fetch('/api/v1/health')
      .then((response) => response.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('нет связи с сервером'))
  }, [])

  return (
    <main style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <h1>QalaFix: панель администратора</h1>
      <p>
        Состояние сервера: <strong>{status}</strong>
      </p>
    </main>
  )
}