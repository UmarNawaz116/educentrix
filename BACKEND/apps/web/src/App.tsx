import { useEffect, useState } from 'react'
import axios from 'axios'
import { HealthResponseSchema, type HealthResponse } from '@educentrix/shared'

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/api/health`)
      .then(({ data }) => setHealth(HealthResponseSchema.parse(data)))
      .catch(() => setError('API unavailable. Start the API and reload.'))
  }, [])

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-4 px-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">Educentrix</p>
      <h1 className="text-4xl font-bold text-slate-950">Learning, connected.</h1>
      <p className="max-w-xl text-slate-600">
        The academic platform foundation is running.
      </p>
      <p className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
        API health:{' '}
        {health ? (health.ok ? 'Connected' : 'Unhealthy') : error ?? 'Checking...'}
      </p>
    </main>
  )
}

export default App
