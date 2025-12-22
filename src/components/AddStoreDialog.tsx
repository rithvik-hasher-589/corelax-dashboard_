
// 'use client'

// import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Label } from '@/components/ui/label'
// import { Textarea } from '@/components/ui/textarea'
// import { useForm } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { createLocationSchema } from '@/lib/validation/location'
// import { LocationAdminClient } from '@/lib/location-admin-client'
// import { useState, useEffect } from 'react'
// import { useToast } from '@/hooks/use-toast'
// import type { CreateLocationPayload } from '@/types'

// interface Props {
//   open: boolean
//   onOpenChange: (open: boolean) => void
//   onCreated?: () => void
//   onUpdated?: () => void
//   // when provided => edit mode
//   initialValues?: (CreateLocationPayload & { id?: string | null }) | null
// }

// const defaultValues: CreateLocationPayload = {
//   name: '',
//   address: '',
//   capacity: 4,
//   timezone: 'Asia/Tokyo',
//   maxVisitMinutes: 60,
//   franchiseId: '',
//   operatingHours: {},
//   isActive: true,
//   isDev: false,
// }

// export default function AddStoreDialog({
//   open,
//   onOpenChange,
//   onCreated,
//   onUpdated,
//   initialValues,
// }: Props) {
//   const { toast } = useToast()
//   const [loading, setLoading] = useState(false)

//   const form = useForm<CreateLocationPayload>({
//     resolver: zodResolver(createLocationSchema as any),
//     defaultValues,
//   })

//   const { register, handleSubmit, reset } = form

//   // Reset form when opening / changing mode
//   useEffect(() => {
//     if (initialValues && initialValues.id) {
//       reset({
//         name: initialValues.name ?? '',
//         address: (initialValues.address as any) ?? '',
//         capacity: initialValues.capacity ?? 4,
//         timezone: initialValues.timezone ?? 'Asia/Tokyo',
//         maxVisitMinutes: initialValues.maxVisitMinutes ?? 60,
//         franchiseId: (initialValues.franchiseId as any) ?? '',
//         operatingHours: initialValues.operatingHours ?? {},
//         isActive: initialValues.isActive ?? true,
//         isDev: initialValues.isDev ?? false,
//       })
//     } else {
//       reset(defaultValues)
//     }
//   }, [initialValues, reset, open])

//   const isEdit = Boolean(initialValues?.id)

//   const onSubmit = async (values: CreateLocationPayload) => {
//     setLoading(true)
//     try {
//       if (isEdit && initialValues?.id) {
//         await LocationAdminClient.updateLocation(initialValues.id, values)
//         toast({ title: 'Location updated' })
//         onUpdated?.()
//       } else {
//         await LocationAdminClient.createLocation(values)
//         toast({ title: 'Location created' })
//         onCreated?.()
//       }
//     } catch (err: any) {
//       console.error('Save location error', err)
//       toast({
//         title: 'Failed to save location',
//         description: err?.message ?? String(err),
//         variant: 'destructive',
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent>
//         <DialogHeader>
//           <DialogTitle>{isEdit ? 'Edit Location' : 'Add Location'}</DialogTitle>
//         </DialogHeader>
//         <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//           <div>
//             <Label htmlFor="name">Name</Label>
//             <Input id="name" {...register('name')} />
//           </div>

//           <div>
//             <Label htmlFor="address">Address</Label>
//             <Textarea id="address" {...register('address')} />
//           </div>

//           <div className="flex gap-2">
//             <div className="flex-1">
//               <Label htmlFor="capacity">Capacity</Label>
//               <Input
//                 id="capacity"
//                 type="number"
//                 {...register('capacity', { valueAsNumber: true })}
//               />
//             </div>
//             <div className="flex-1">
//               <Label htmlFor="timezone">Timezone</Label>
//               <Input id="timezone" {...register('timezone')} />
//             </div>
//           </div>

//           <div>
//             <Label htmlFor="franchiseId">Franchise ID</Label>
//             <Input
//               id="franchiseId"
//               placeholder="Franchise UUID"
//               {...register('franchiseId')}
//             />
//           </div>

//           <div className="flex justify-end gap-2">
//             <Button
//               variant="outline"
//               type="button"
//               onClick={() => onOpenChange(false)}
//             >
//               Cancel
//             </Button>
//             <Button type="submit" disabled={loading}>
//               {loading ? (isEdit ? 'Updating...' : 'Creating...') : isEdit ? 'Update' : 'Create'}
//             </Button>
//           </div>
//         </form>
//       </DialogContent>
//     </Dialog>
//   )
// }


'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createLocationSchema } from '@/lib/validation/location'
import { LocationAdminClient } from '@/lib/location-admin-client'
import { useState, useEffect } from 'react'
import { useToast } from '@/hooks/use-toast'
import type { CreateLocationPayload } from '@/types'

interface Franchise {
  id: string
  name: string
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
  onUpdated?: () => void
  initialValues?: (CreateLocationPayload & { id?: string | null }) | null
}

const defaultValues: CreateLocationPayload = {
  name: '',
  address: '',
  capacity: 4,
  timezone: 'Asia/Tokyo',
  maxVisitMinutes: 60,
  franchiseId: '',
  operatingHours: {},
  isActive: true,
  isDev: false,
}

export default function AddStoreDialog({
  open,
  onOpenChange,
  onCreated,
  onUpdated,
  initialValues,
}: Props) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [franchises, setFranchises] = useState<Franchise[]>([])
  const [franchiseLoading, setFranchiseLoading] = useState(false)
  const [franchiseError, setFranchiseError] = useState<string | null>(null)

  const form = useForm<CreateLocationPayload>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createLocationSchema as any),
    defaultValues,
  })

  const { register, handleSubmit, reset } = form

  // fetch franchises when component mounts / dialog opens
  useEffect(() => {
    let mounted = true
    async function loadFranchises() {
      setFranchiseLoading(true)
      setFranchiseError(null)
      try {
        const res = await fetch('/api/franchise')
        if (!res.ok) throw new Error((await res.json()).error ?? 'Failed to load')
        const body = await res.json()
        if (!mounted) return
        setFranchises(body.franchises ?? [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        console.error('loadFranchises error', err)
        setFranchiseError(err?.message ?? String(err))
      } finally {
        if (mounted) setFranchiseLoading(false)
      }
    }

    if (open) loadFranchises()
    return () => {
      mounted = false
    }
  }, [open])

  // Reset form when opening / changing mode
  useEffect(() => {
    if (initialValues && initialValues.id) {
      reset({
        name: initialValues.name ?? '',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        address: (initialValues.address as any) ?? '',
        capacity: initialValues.capacity ?? 4,
        timezone: initialValues.timezone ?? 'Asia/Tokyo',
        maxVisitMinutes: initialValues.maxVisitMinutes ?? 60,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        franchiseId: (initialValues.franchiseId as any) ?? '',
        operatingHours: initialValues.operatingHours ?? {},
        isActive: initialValues.isActive ?? true,
        isDev: initialValues.isDev ?? false,
      })
    } else {
      reset(defaultValues)
    }
  }, [initialValues, reset, open])

  const isEdit = Boolean(initialValues?.id)

  const onSubmit = async (values: CreateLocationPayload) => {
    setLoading(true)
    try {
      if (isEdit && initialValues?.id) {
        await LocationAdminClient.updateLocation(initialValues.id, values)
        toast({ title: 'Location updated' })
        onUpdated?.()
      } else {
        await LocationAdminClient.createLocation(values)
        toast({ title: 'Location created' })
        onCreated?.()
      }
      onOpenChange(false)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error('Save location error', err)
      toast({
        title: 'Failed to save location',
        description: err?.message ?? String(err),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Location' : 'Add Location'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register('name')} />
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Textarea id="address" {...register('address')} />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                {...register('capacity', { valueAsNumber: true })}
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="timezone">Timezone</Label>
              <Input id="timezone" {...register('timezone')} />
            </div>
          </div>

          <div>
            <Label htmlFor="franchiseId">Franchise</Label>
            {franchiseLoading ? (
              <div className="p-2 text-sm text-gray-500">Loading franchises...</div>
            ) : franchiseError ? (
              <div className="p-2 text-sm text-red-600">Failed to load franchises: {franchiseError}</div>
            ) : (
              <select
                id="franchiseId"
                {...register('franchiseId')}
                className="w-full border rounded px-3 py-2"
                defaultValue={initialValues?.franchiseId ?? ''}
              >
                <option value="">-- No franchise / select one --</option>
                {franchises.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (isEdit ? 'Updating...' : 'Creating...') : isEdit ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
