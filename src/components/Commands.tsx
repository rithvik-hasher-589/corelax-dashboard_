'use client'

import { useState } from 'react'

// type Quick = {
//   id: string
//   label: string
//   service: string
//   command: string
//   payload: object
// }

// const QUICK_SNIPPETS: Quick[] = [
//   { id: 'oxy_start', label: 'Start Oxy (15m)', service: 'svc-mukougaoka-01', command: 'oxy_start', payload: { target: 'esp-oxy-01', minutes: 15 } },
//   { id: 'oxy_stop', label: 'Stop Oxy', service: 'svc-mukougaoka-01', command: 'oxy_stop', payload: { target: 'esp-oxy-01', minutes: 15 } },
//   { id: 'start_chair_01', label: 'Start Chair 01 (15m)', service: 'svc-mukougaoka-01', command: 'start', payload: { target: 'esp-chair-01', minutes: 15 } },
//   { id: 'stop_chair_01', label: 'Stop Chair 01 (pulse)', service: 'svc-mukougaoka-01', command: 'stop', payload: { target: 'esp-chair-01', off_ms: 2000, on_ms: 25000 } },
//   // ...add more quick actions here
// ]
type Quick = {
  id: string
  label: string
  service: string
  command: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: Record<string, any>
}

const QUICK_SNIPPETS: Quick[] = [
  { id: 'oxy_start', label: 'Start Oxy (15m)', service: 'svc-mukougaoka-01', command: 'oxy_start', payload: { target: 'esp-oxy-01', minutes: 15 } },
  { id: 'oxy_stop', label: 'Stop Oxy (15m)', service: 'svc-mukougaoka-01', command: 'oxy_stop', payload: { target: 'esp-oxy-01', minutes: 15 } },

  { id: 'water_pulse', label: 'Water Pulse (2s)', service: 'svc-mukougaoka-01', command: 'water_pulse', payload: { target: 'esp-cooler-01', pulse_ms: 2000 } },

  { id: 'start_chair_01', label: 'Start Chair 01 (15m)', service: 'svc-mukougaoka-01', command: 'start', payload: { target: 'esp-chair-01', minutes: 15 } },
  { id: 'start_chair_02', label: 'Start Chair 02 (15m)', service: 'svc-mukougaoka-01', command: 'start', payload: { target: 'esp-chair-02', minutes: 15 } },
  { id: 'start_chair_03', label: 'Start Chair 03 (15m)', service: 'svc-mukougaoka-01', command: 'start', payload: { target: 'esp-chair-03', minutes: 15 } },
  { id: 'start_chair_04', label: 'Start Chair 04 (15m)', service: 'svc-mukougaoka-01', command: 'start', payload: { target: 'esp-chair-04', minutes: 15 } },
  { id: 'start_chair_05', label: 'Start Chair 05 (15m)', service: 'svc-mukougaoka-01', command: 'start', payload: { target: 'esp-chair-05', minutes: 15 } },

  { id: 'stop_chair_01', label: 'Stop Chair 01 (pulse)', service: 'svc-mukougaoka-01', command: 'stop', payload: { target: 'esp-chair-01', off_ms: 2000, on_ms: 25000 } },
  { id: 'stop_chair_02', label: 'Stop Chair 02 (pulse)', service: 'svc-mukougaoka-01', command: 'stop', payload: { target: 'esp-chair-02', off_ms: 2000, on_ms: 30000 } },
  { id: 'stop_chair_03', label: 'Stop Chair 03 (pulse)', service: 'svc-mukougaoka-01', command: 'stop', payload: { target: 'esp-chair-03', off_ms: 2000, on_ms: 30000 } },
  { id: 'stop_chair_04', label: 'Stop Chair 04 (pulse)', service: 'svc-mukougaoka-01', command: 'stop', payload: { target: 'esp-chair-04', off_ms: 2000, on_ms: 30000 } },
  { id: 'stop_chair_05', label: 'Stop Chair 05 (pulse)', service: 'svc-mukougaoka-01', command: 'stop', payload: { target: 'esp-chair-05', off_ms: 2000, on_ms: 30000 } },

  { id: 'emergency_door_start', label: 'Emergency Door Start', service: 'svc-mukougaoka-01', command: 'EMERGENCY_DOOR_START', payload: { target: 'esp-door-01' } },
  { id: 'emergency_door_stop', label: 'Emergency Door Stop', service: 'svc-mukougaoka-01', command: 'EMERGENCY_DOOR_STOP', payload: { target: 'esp-door-01' } },
  { id: 'open_door', label: 'Open Door', service: 'svc-mukougaoka-01', command: 'open_door', payload: { target: 'esp-door-01' } },
]

export default function CommandRunner() {
  const [service, setService] = useState('')
  const [command, setCommand] = useState('')
  const [payloadText, setPayloadText] = useState('{}')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  function applyQuick(q: Quick) {
    setService(q.service)
    setCommand(q.command)
    setPayloadText(JSON.stringify(q.payload, null, 2))
    setResult(null)
    setError(null)
  }

  function prettifyPayload() {
    try {
      const parsed = JSON.parse(payloadText || '{}')
      setPayloadText(JSON.stringify(parsed, null, 2))
      setError(null)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setError('Invalid JSON: ' + (e.message ?? 'parse error'))
    }
  }

  async function run(payloadObj: object) {
    if (!service.trim() || !command.trim()) {
      setError('Service and command are required.')
      return
    }

    setRunning(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch('/api/commands', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // If you use an admin header approach, pass it here (set env var in Vercel)
          'x-admin-secret': (process.env.NEXT_PUBLIC_ADMIN_DASH_SECRET || '')
        },
        body: JSON.stringify({ service: service.trim(), command: command.trim(), payload: payloadObj })
      })

      const body = await res.json()
      if (!res.ok) {
        setError(body?.error ?? 'Server error')
      } else {
        setResult(JSON.stringify(body.result ?? body, null, 2))
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setError(e?.message ?? String(e))
    } finally {
      setRunning(false)
      setConfirmOpen(false)
    }
  }

  const onRunClick = () => {
    try {
      const parsed = JSON.parse(payloadText || '{}')
      // show confirm modal
      setConfirmOpen(true)
      setError(null)
      // store parsed payload somewhere? We'll pass it when confirmed
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).__cmd_payload_for_confirm = parsed
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setError('Invalid JSON payload: ' + (e.message ?? 'parse error'))
    }
  }

  const confirmRun = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload = (window as any).__cmd_payload_for_confirm ?? {}
    run(payload)
  }

  const copyResult = async () => {
    if (!result) return
    await navigator.clipboard.writeText(result)
    // small feedback
    setResult(prev => (prev ? prev + '\n\n(copied)' : prev))
  }

  const resetForm = () => {
    setService('')
    setCommand('')
    setPayloadText('{}')
    setResult(null)
    setError(null)
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Admin Command Runner</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick snippets */}
        <aside className="md:col-span-1 bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Quick snippets</h3>
            <button onClick={() => { setService(''); setCommand(''); setPayloadText('{}'); }} className="text-xs text-blue-600 hover:underline">Clear</button>
          </div>

          <div className="space-y-2">
            {QUICK_SNIPPETS.map(q => (
              <button
                key={q.id}
                onClick={() => applyQuick(q)}
                className="w-full text-left p-2 rounded border hover:shadow-sm flex items-center gap-2"
                title={q.label}
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-gray-100 text-sm font-medium">{q.label.split(' ')[0].slice(0,2).toUpperCase()}</span>
                <div className="flex-1">
                  <div className="font-medium text-sm">{q.label}</div>
                  <div className="text-xs text-gray-500">{q.service} · {q.command}</div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Runner form */}
        <section className="md:col-span-2 bg-white rounded-lg shadow p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <div className="text-xs text-gray-600 mb-1">Service</div>
              <input
                value={service}
                onChange={(e) => setService(e.target.value)}
                placeholder="e.g. svc-mukougaoka-01"
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </label>

            <label className="block">
              <div className="text-xs text-gray-600 mb-1">Command</div>
              <input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="e.g. start / stop / oxy_start"
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-gray-600">Payload (JSON)</div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={prettifyPayload} className="text-xs text-gray-600 hover:underline">Format</button>
                <button type="button" onClick={() => { setPayloadText('{}'); }} className="text-xs text-gray-600 hover:underline">Reset</button>
              </div>
            </div>

            <textarea
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              rows={10}
              className="w-full font-mono text-sm border rounded p-3 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

          <div className="flex items-center gap-3">
            <button
              onClick={onRunClick}
              disabled={running}
              className="flex items-center gap-2 px-4 py-2 rounded bg-red-600 text-white hover:opacity-95 disabled:opacity-60"
            >
              {running ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" strokeDasharray="60" /></svg>
                  Running…
                </>
              ) : (
                'Run command'
              )}
            </button>

            <button onClick={resetForm} className="px-4 py-2 rounded border">Reset</button>

            <div className="ml-auto text-sm text-gray-500">
              <span className="font-medium">Preview:</span> <span className="ml-2 text-xs">{command || '—'}</span>
              <span className="mx-2">•</span>
              <span className="text-xs">{service || '—'}</span>
            </div>
          </div>

          {/* Result area */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium">Result</div>
              <div className="flex items-center gap-2">
                <button onClick={copyResult} disabled={!result} className="text-xs px-2 py-1 rounded border disabled:opacity-50">Copy</button>
                <button onClick={() => { setResult(null); setError(null); }} className="text-xs px-2 py-1 rounded border">Clear</button>
              </div>
            </div>

            <pre className="bg-gray-50 border rounded p-3 min-h-[80px] text-xs whitespace-pre-wrap">
              {running ? 'Running…' : (result ?? (error ? 'Error — see above' : '-'))}
            </pre>
          </div>
        </section>
      </div>

      {/* Confirm modal */}
      {confirmOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmOpen(false)} />
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-lg p-6 z-10">
            <h4 className="text-lg font-semibold mb-2">Confirm command</h4>
            <div className="text-sm text-gray-600 mb-3">Are you sure you want to run this command? This action will be executed immediately.</div>

            <div className="mb-3">
              <div className="text-xs text-gray-500">Service</div>
              <div className="font-medium">{service}</div>
            </div>

            <div className="mb-3">
              <div className="text-xs text-gray-500">Command</div>
              <div className="font-medium">{command}</div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-gray-500 mb-1">Payload</div>
              <div className="font-mono text-xs bg-gray-50 border rounded p-3 max-h-40 overflow-auto">{payloadText}</div>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmOpen(false)} className="px-3 py-1 rounded border">Cancel</button>
              <button onClick={confirmRun} className="px-3 py-1 rounded bg-red-600 text-white">Confirm & Run</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
