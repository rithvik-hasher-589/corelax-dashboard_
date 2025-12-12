

// 'use client'

// import { useEffect, useState } from 'react'

// type Machine = {
//   id: string
//   location_id: string
//   machine_number: number
//   machine_type: string
//   status: string
//   last_maintenance?: string | null
//   total_usage_minutes?: number
//   device_id?: string | null
//   created_at?: string
//   updated_at?: string | null
// }

// type Location = {
//   id: string
//   name: string
// }

// export default function Machines() {
//   const [machines, setMachines] = useState<Machine[]>([])
//   const [locations, setLocations] = useState<Location[]>([])
//   const [loading, setLoading] = useState(false)
//   const [openForm, setOpenForm] = useState(false)
//   const [editing, setEditing] = useState<Machine | null>(null)
//   const [form, setForm] = useState<Partial<Machine>>({})

//   const fetchMachines = async () => {
//     setLoading(true)
//     try {
//       const res = await fetch('/api/machines')
//       const body = await res.json()
//       setMachines(body.machines ?? [])
//     } catch (err) {
//       console.error('fetchMachines error', err)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const fetchLocations = async () => {
//     try {
//       const res = await fetch('/api/locations')
//       const body = await res.json()
//       setLocations(body.locations ?? [])
//     } catch (err) {
//       console.error('fetchLocations error', err)
//     }
//   }

//   useEffect(() => {
//     fetchMachines()
//     fetchLocations()
//   }, [])

//   const openNew = () => {
//     setEditing(null)
//     setForm({})
//     setOpenForm(true)
//   }

//   const openEdit = (m: Machine) => {
//     setEditing(m)
//     setForm({ ...m })
//     setOpenForm(true)
//   }

//   const submit = async (e?: any) => {
//     if (e) e.preventDefault()
//     try {
//       if (editing) {
//         const res = await fetch(`/api/machines/${editing.id}`, {
//           method: 'PATCH',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify(form),
//         })
//         if (!res.ok) throw new Error((await res.json()).error ?? 'Update failed')
//       } else {
//         const res = await fetch('/api/machines', {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify(form),
//         })
//         if (!res.ok) throw new Error((await res.json()).error ?? 'Create failed')
//       }
//       setOpenForm(false)
//       fetchMachines()
//     } catch (err) {
//       console.error('submit machine error', err)
//       alert((err as any).message ?? 'Error')
//     }
//   }

//   const remove = async (id: string) => {
//     if (!confirm('Delete machine?')) return
//     try {
//       const res = await fetch(`/api/machines/${id}`, { method: 'DELETE' })
//       if (!res.ok) throw new Error((await res.json()).error ?? 'Delete failed')
//       fetchMachines()
//     } catch (err) {
//       console.error('delete machine error', err)
//       alert('Delete failed')
//     }
//   }

//   const getLocationName = (id?: string | null) => {
//     if (!id) return ''
//     const loc = locations.find(l => l.id === id)
//     return loc ? loc.name : id
//   }

//   return (
//     <div>
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-xl font-semibold">Machines</h2>
//         <div>
//           <button onClick={openNew} className="px-3 py-1 rounded bg-blue-600 text-white">Add machine</button>
//           <button onClick={() => { fetchMachines(); fetchLocations(); }} className="ml-2 px-3 py-1 rounded border">Refresh</button>
//         </div>
//       </div>

//       <div className="overflow-auto bg-white rounded shadow">
//         <table className="w-full text-sm">
//           <thead>
//             <tr className="text-left border-b">
//               <th className="p-2">#</th>
//               <th className="p-2">Type</th>
//               <th className="p-2">Status</th>
//               <th className="p-2">Device</th>
//               <th className="p-2">Location</th>
//               <th className="p-2">Usage</th>
//               <th className="p-2">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {loading ? (
//               <tr><td colSpan={7} className="p-4">Loading...</td></tr>
//             ) : machines.length === 0 ? (
//               <tr><td colSpan={7} className="p-4">No machines</td></tr>
//             ) : machines.map((m) => (
//               <tr key={m.id} className="border-b">
//                 <td className="p-2">{m.machine_number}</td>
//                 <td className="p-2">{m.machine_type}</td>
//                 <td className="p-2">{m.status}</td>
//                 <td className="p-2">{m.device_id}</td>
//                 <td className="p-2">{getLocationName(m.location_id)}</td>
//                 <td className="p-2">{m.total_usage_minutes ?? 0}</td>
//                 <td className="p-2">
//                   <button onClick={() => openEdit(m)} className="mr-2 text-sm text-blue-600">Edit</button>
//                   <button onClick={() => remove(m.id)} className="text-sm text-red-600">Delete</button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {openForm && (
//         <div className="fixed inset-0 flex items-center justify-center bg-black/40">
//           <form onSubmit={submit} className="bg-white p-6 rounded shadow w-full max-w-md">
//             <h3 className="text-lg font-medium mb-4">{editing ? 'Edit Machine' : 'Add Machine'}</h3>

//             <label className="block mb-2">
//               <div className="text-sm text-gray-600">Location</div>
//               <select
//                 required
//                 value={form.location_id ?? ''}
//                 onChange={(e) => setForm(f => ({ ...f, location_id: e.target.value }))}
//                 className="w-full border p-2 rounded"
//               >
//                 <option value="">-- Select location --</option>
//                 {locations.map(loc => (
//                   <option key={loc.id} value={loc.id}>
//                     {loc.name}
//                   </option>
//                 ))}
//               </select>
//             </label>

//             <label className="block mb-2">
//               <div className="text-sm text-gray-600">Machine Number</div>
//               <input required type="number" value={form.machine_number ?? ''} onChange={(e) => setForm(f => ({ ...f, machine_number: Number(e.target.value) }))} className="w-full border p-2 rounded" />
//             </label>

//             <label className="block mb-2">
//               <div className="text-sm text-gray-600">Type</div>
//               <input required value={form.machine_type ?? ''} onChange={(e) => setForm(f => ({ ...f, machine_type: e.target.value }))} className="w-full border p-2 rounded" />
//             </label>

//             <label className="block mb-2">
//               <div className="text-sm text-gray-600">Status</div>
//               <input required value={form.status ?? 'available'} onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))} className="w-full border p-2 rounded" />
//             </label>

//             <label className="block mb-2">
//               <div className="text-sm text-gray-600">Device ID</div>
//               <input value={form.device_id ?? ''} onChange={(e) => setForm(f => ({ ...f, device_id: e.target.value }))} className="w-full border p-2 rounded" />
//             </label>

//             <div className="flex justify-end mt-4 space-x-2">
//               <button type="button" onClick={() => setOpenForm(false)} className="px-3 py-1 rounded border">Cancel</button>
//               <button type="submit" className="px-3 py-1 rounded bg-blue-600 text-white">{editing ? 'Save' : 'Create'}</button>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   )
// }

'use client'

import { useEffect, useState } from 'react'

type Machine = {
  id: string
  location_id: string
  machine_number: number
  machine_type: string
  status: string
  last_maintenance?: string | null
  total_usage_minutes?: number
  device_id?: string | null
  created_at?: string
  updated_at?: string | null
}

type Location = {
  id: string
  name: string
}

export default function Machines() {
  const [machines, setMachines] = useState<Machine[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(false)
  const [openForm, setOpenForm] = useState(false)
  const [editing, setEditing] = useState<Machine | null>(null)
  const [form, setForm] = useState<Partial<Machine>>({})

  const fetchMachines = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/machines')
      const body = await res.json()
      setMachines(body.machines ?? [])
    } catch (err) {
      console.error('fetchMachines error', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchLocations = async () => {
    try {
      const res = await fetch('/api/locations')
      const body = await res.json()
      setLocations(body.locations ?? [])
    } catch (err) {
      console.error('fetchLocations error', err)
    }
  }

  useEffect(() => {
    fetchMachines()
    fetchLocations()
  }, [])

  const openNew = () => {
    setEditing(null)
    setForm({status: 'available'})
    setOpenForm(true)
  }

  const openEdit = (m: Machine) => {
    setEditing(m)
    setForm({ ...m })
    setOpenForm(true)
  }

  // const submit = async (e?: React.FormEvent<HTMLFormElement>) => {
  //   if (e) e.preventDefault()
  //   try {
  //     const payload: Partial<Machine> = { ...form }
  //     if (!payload.device_id && payload.machine_type) {
  //       payload.device_id = generateDeviceId(payload.machine_type, machines)
  //     }

  //     if (editing) {
  //       const res = await fetch(`/api/machines/${editing.id}`, {
  //         method: 'PATCH',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify(payload),
  //       })
  //       if (!res.ok) throw new Error((await res.json()).error ?? 'Update failed')
  //     } else {
  //       const res = await fetch('/api/machines', {
  //         method: 'POST',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify(payload),
  //       })
  //       if (!res.ok) throw new Error((await res.json()).error ?? 'Create failed')
  //     }
  //     setOpenForm(false)
  //     fetchMachines()
  //   } catch (err) {
  //     console.error('submit machine error', err)
  //     alert((err as any).message ?? 'Error')
  //   }
  // }
const submit = async (e?: React.FormEvent<HTMLFormElement>) => {
  if (e) e.preventDefault()
  try {
    const payload: Partial<Machine> = { ...form }
    // generate device id if needed
    if (!payload.device_id && payload.machine_type) {
      payload.device_id = generateDeviceId(payload.machine_type, machines)
    }

    // If creating (not editing): register device first
    if (!editing) {
      if (!payload.device_id) {
        throw new Error('device_id generation failed')
      }

      // POST to /api/devices to register device (idempotent)
      const deviceRes = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_id: payload.device_id,
          device_type: payload.machine_type ?? null,
        }),
      })

      if (!deviceRes.ok) {
        const json = await deviceRes.json().catch(() => ({}))
        throw new Error(json.error ?? `Failed to register device (${deviceRes.status})`)
      }
      // optionally use returned device info if needed:
      // const deviceBody = await deviceRes.json()
    }

    if (editing) {
      const res = await fetch(`/api/machines/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error((await res.json()).error ?? 'Update failed')
    } else {
      const res = await fetch('/api/machines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error((await res.json()).error ?? 'Create failed')
    }

    setOpenForm(false)
    fetchMachines()
  } catch (err) {
    console.error('submit machine error', err)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    alert((err as any).message ?? 'Error')
  }
}

  const remove = async (id: string) => {
    if (!confirm('Delete machine?')) return
    try {
      const res = await fetch(`/api/machines/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error((await res.json()).error ?? 'Delete failed')
      fetchMachines()
    } catch (err) {
      console.error('delete machine error', err)
      alert('Delete failed')
    }
  }

  const getLocationName = (id?: string | null) => {
    if (!id) return ''
    const loc = locations.find(l => l.id === id)
    return loc ? loc.name : id
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'available':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'in_use':
      case 'in use':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'offline':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

// Assumptions:
// - `machines` is an array in scope: [{ device_id: 'esp-chair-01', machine_type: 'chairs', ... }, ...]
// - `form`, `setForm`, `submit`, `editing`, `openForm`, `setOpenForm`, `locations` already exist as in your snippet.

  // Valid DB enum values for machine_type_enum
  const typeOptions: { value: string; label: string }[] = [
  { value: 'massage_chair', label: 'Chair' },
  { value: 'oxygen_capsule', label: 'Oxygen Capsule' },
  { value: 'water_server', label: 'Water Server' },
]

  const formatMachineType = (value?: string | null) => {
    if (!value) return ''
    const opt = typeOptions.find(o => o.value === value)
    return opt ? opt.label : value.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  }

function generateDeviceId(machineType: string, machines: Machine[] = []) {
  if (!machineType) return '';

  // map machine_type values to device prefix and step
    const map: Record<string, { prefix: string; step: number; start: number }> = {
      massage_chair: { prefix: 'chair', step: 1, start: 1 },
      water_server: { prefix: 'cooler', step: 1, start: 1 },
      oxygen_capsule: { prefix: 'oxy', step: 1, start: 1 },
    }

  const cfg = map[machineType];
  if (!cfg) return '';

  const { prefix, step, start } = cfg;
  const re = new RegExp(`^esp-${prefix}-(\\d+)$`, 'i');

  // find highest numeric suffix among existing matching device_ids
  let max = 0;
  machines.forEach(m => {
    if (!m?.device_id) return;
    const match = m.device_id.match(re);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!Number.isNaN(n) && n > max) max = n;
    }
  });

  const next = max === 0 ? start : max + step;
  // pad to 2 digits (change pad length if you want 3+ digits)
  const padded = String(next).padStart(2, '0');
  return `esp-${prefix}-${padded}`;
}

// call generate when machine_type changes (but don't overwrite when editing and device_id exists)
useEffect(() => {
  // only auto-set when not editing OR when editing AND device_id is empty
  const shouldAutoSet =
    !!form.machine_type && (!editing || (editing && !form.device_id));

  if (!shouldAutoSet) return;

  const newId = generateDeviceId(form.machine_type as string, machines);
  if (newId) {
    setForm(f => ({ ...f, device_id: newId }));
  }
}, [form.machine_type, machines, editing]); // eslint-disable-line react-hooks/exhaustive-deps

{/* Updated form UI: */ }
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Machines</h2>
              <p className="text-sm text-gray-600 mt-1">{machines.length} total machines</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { fetchMachines(); fetchLocations(); }}
                className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200 font-medium text-sm shadow-sm"
              >
                ↻ Refresh
              </button>
              <button
                onClick={openNew}
                className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200 font-medium text-sm shadow-sm"
              >
                + Add Machine
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">#</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Device ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Usage (min)</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
                        <span className="ml-3 text-gray-600">Loading machines...</span>
                      </div>
                    </td>
                  </tr>
                ) : machines.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      No machines found. Click &quot;Add Machine&quot; to create one.
                    </td>
                  </tr>
                ) : machines.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{m.machine_number}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{formatMachineType(m.machine_type)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(m.status)}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 font-mono">{m.device_id || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{getLocationName(m.location_id)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{m.total_usage_minutes ?? 0}</td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={() => openEdit(m)}
                        className="text-blue-600 hover:text-blue-800 font-medium mr-4 transition-colors duration-150"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => remove(m.id)}
                        className="text-red-600 hover:text-red-800 font-medium transition-colors duration-150"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden space-y-4">
          {loading ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="flex justify-center items-center">
                <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
                <span className="ml-3 text-gray-600">Loading machines...</span>
              </div>
            </div>
          ) : machines.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
              No machines found. Click &quot;Add Machine&quot; to create one.
            </div>
          ) : machines.map((m) => (
            <div key={m.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                    {m.machine_number}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{formatMachineType(m.machine_type)}</h3>
                    <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full border mt-1 ${getStatusColor(m.status)}`}>
                      {m.status}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Location:</span>
                  <span className="text-gray-900 font-medium">{getLocationName(m.location_id)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Device ID:</span>
                  <span className="text-gray-900 font-mono text-xs">{m.device_id || '—'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Usage:</span>
                  <span className="text-gray-900 font-medium">{m.total_usage_minutes ?? 0} min</span>
                </div>
              </div>
              
              <div className="flex gap-2 pt-3 border-t border-gray-200">
                <button
                  onClick={() => openEdit(m)}
                  className="flex-1 px-3 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 font-medium text-sm transition-colors duration-150"
                >
                  Edit
                </button>
                <button
                  onClick={() => remove(m.id)}
                  className="flex-1 px-3 py-2 rounded-lg border border-red-600 text-red-600 hover:bg-red-50 font-medium text-sm transition-colors duration-150"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* {Modal Form} */}
      {openForm && (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 z-50">
    <form onSubmit={submit} className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
        <h3 className="text-xl font-bold text-gray-900">{editing ? 'Edit Machine' : 'Add Machine'}</h3>
        <p className="text-sm text-gray-600 mt-1">Fill in the machine details below</p>
      </div>

      <div className="p-6 space-y-4">
        <label className="block">
          <div className="text-sm font-medium text-gray-700 mb-1">Location *</div>
          <select
            required
            value={form.location_id ?? ''}
            onChange={(e) => setForm(f => ({ ...f, location_id: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          >
            <option value="">— Select location —</option>
            {locations.map(loc => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <div className="text-sm font-medium text-gray-700 mb-1">Machine Number *</div>
          <input
            required
            type="number"
            value={form.machine_number ?? ''}
            onChange={(e) => setForm(f => ({ ...f, machine_number: Number(e.target.value) }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            placeholder="e.g., 1"
          />
        </label>

        <label className="block">
          <div className="text-sm font-medium text-gray-700 mb-1">Type *</div>
          <select
            required
            value={form.machine_type ?? ''}
            onChange={(e) => setForm(f => ({ ...f, machine_type: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          >
            <option value="">— Select type —</option>
            {typeOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <div className="text-sm font-medium text-gray-700 mb-1">Status *</div>
          <select
            required
            value={form.status ?? 'available'}
            onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          >
            <option value="available">Available</option>
            <option value="maintenance">Maintenance</option>
            <option value="offline">Offline</option>
          </select>
        </label>

        <label className="block">
          <div className="text-sm font-medium text-gray-700 mb-1">Device ID</div>
          <input
            value={form.device_id ?? ''}
            readOnly
            onChange={(e) => setForm(f => ({ ...f, device_id: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50"
            placeholder="Auto-generated"
          />
        </label>
      </div>

      <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-xl flex gap-3">
        <button
          type="button"
          onClick={() => setOpenForm(false)}
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 font-medium transition-colors duration-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium transition-colors duration-200 shadow-sm"
        >
          {editing ? 'Save Changes' : 'Create Machine'}
        </button>
      </div>
    </form>
  </div>
)}

    </div>
  )
}