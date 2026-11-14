import { useEffect, useState } from 'react'

type ApiStatus = 'loading' | 'online' | 'offline'

export default function App() {
  const [status, setStatus] = useState<ApiStatus>('loading')

  useEffect(() => {
    fetch('/api/health')
      .then((response) => setStatus(response.ok ? 'online' : 'offline'))
      .catch(() => setStatus('offline'))
  }, [])

  return (
    <main>
      <h1>Atelier</h1>
      <p>Cut list optimizer for woodworkers.</p>
      <p role="status">API: {status}</p>
    </main>
  )
}
