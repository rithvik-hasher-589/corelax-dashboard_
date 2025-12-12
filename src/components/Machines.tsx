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

// export default function Machines() {
//   const [machines, setMachines] = useState<Machine[]>([])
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

//   useEffect(() => { fetchMachines() }, [])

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

//   return (
//     <div>
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-xl font-semibold">Machines</h2>
//         <div>
//           <button onClick={openNew} className="px-3 py-1 rounded bg-blue-600 text-white">Add machine</button>
//           <button onClick={fetchMachines} className="ml-2 px-3 py-1 rounded border">Refresh</button>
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
//                 <td className="p-2">{m.location_id}</td>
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
//               <div className="text-sm text-gray-600">Location ID</div>
//               <input required value={form.location_id ?? ''} onChange={(e) => setForm(f => ({ ...f, location_id: e.target.value }))} className="w-full border p-2 rounded" />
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
    setForm({})
    setOpenForm(true)
  }

  const openEdit = (m: Machine) => {
    setEditing(m)
    setForm({ ...m })
    setOpenForm(true)
  }

  const submit = async (e?: any) => {
    if (e) e.preventDefault()
    try {
      if (editing) {
        const res = await fetch(`/api/machines/${editing.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        if (!res.ok) throw new Error((await res.json()).error ?? 'Update failed')
      } else {
        const res = await fetch('/api/machines', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        if (!res.ok) throw new Error((await res.json()).error ?? 'Create failed')
      }
      setOpenForm(false)
      fetchMachines()
    } catch (err) {
      console.error('submit machine error', err)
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

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Machines</h2>
        <div>
          <button onClick={openNew} className="px-3 py-1 rounded bg-blue-600 text-white">Add machine</button>
          <button onClick={() => { fetchMachines(); fetchLocations(); }} className="ml-2 px-3 py-1 rounded border">Refresh</button>
        </div>
      </div>

      <div className="overflow-auto bg-white rounded shadow">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="p-2">#</th>
              <th className="p-2">Type</th>
              <th className="p-2">Status</th>
              <th className="p-2">Device</th>
              <th className="p-2">Location</th>
              <th className="p-2">Usage</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="p-4">Loading...</td></tr>
            ) : machines.length === 0 ? (
              <tr><td colSpan={7} className="p-4">No machines</td></tr>
            ) : machines.map((m) => (
              <tr key={m.id} className="border-b">
                <td className="p-2">{m.machine_number}</td>
                <td className="p-2">{m.machine_type}</td>
                <td className="p-2">{m.status}</td>
                <td className="p-2">{m.device_id}</td>
                <td className="p-2">{getLocationName(m.location_id)}</td>
                <td className="p-2">{m.total_usage_minutes ?? 0}</td>
                <td className="p-2">
                  <button onClick={() => openEdit(m)} className="mr-2 text-sm text-blue-600">Edit</button>
                  <button onClick={() => remove(m.id)} className="text-sm text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {openForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40">
          <form onSubmit={submit} className="bg-white p-6 rounded shadow w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">{editing ? 'Edit Machine' : 'Add Machine'}</h3>

            <label className="block mb-2">
              <div className="text-sm text-gray-600">Location</div>
              <select
                required
                value={form.location_id ?? ''}
                onChange={(e) => setForm(f => ({ ...f, location_id: e.target.value }))}
                className="w-full border p-2 rounded"
              >
                <option value="">-- Select location --</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block mb-2">
              <div className="text-sm text-gray-600">Machine Number</div>
              <input required type="number" value={form.machine_number ?? ''} onChange={(e) => setForm(f => ({ ...f, machine_number: Number(e.target.value) }))} className="w-full border p-2 rounded" />
            </label>

            <label className="block mb-2">
              <div className="text-sm text-gray-600">Type</div>
              <input required value={form.machine_type ?? ''} onChange={(e) => setForm(f => ({ ...f, machine_type: e.target.value }))} className="w-full border p-2 rounded" />
            </label>

            <label className="block mb-2">
              <div className="text-sm text-gray-600">Status</div>
              <input required value={form.status ?? 'available'} onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))} className="w-full border p-2 rounded" />
            </label>

            <label className="block mb-2">
              <div className="text-sm text-gray-600">Device ID</div>
              <input value={form.device_id ?? ''} onChange={(e) => setForm(f => ({ ...f, device_id: e.target.value }))} className="w-full border p-2 rounded" />
            </label>

            <div className="flex justify-end mt-4 space-x-2">
              <button type="button" onClick={() => setOpenForm(false)} className="px-3 py-1 rounded border">Cancel</button>
              <button type="submit" className="px-3 py-1 rounded bg-blue-600 text-white">{editing ? 'Save' : 'Create'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
