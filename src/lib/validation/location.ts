import { z } from 'zod'

export const createLocationSchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().min(5).max(255).optional().nullable(),
  capacity: z.number().int().min(1).max(1000).optional(),
  timezone: z.string().optional().nullable(),
  maxVisitMinutes: z.number().int().min(1).max(24 * 60).optional(),
  franchiseId: z.string().uuid().nullable().optional(),
  operatingHours: z.record(z.string(), z.object({ open: z.string(), close: z.string() })).optional(),
  isActive: z.boolean().optional(),
  isDev: z.boolean().optional(),
})

export type CreateLocationInput = z.infer<typeof createLocationSchema>
