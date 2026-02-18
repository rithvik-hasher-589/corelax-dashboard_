import { z } from 'zod'

export const createLocationSchema = z.object({
  name: z.string().min(1),
  address: z.string().optional().nullable(),
  capacity: z.number(),
  timezone: z.string(),
  maxVisitMinutes: z.number(),
  franchiseId: z.string().optional().nullable(),
  operatingHours: z.record(z.string(), z.any()).default({}),
  isActive: z.boolean().default(true),
  isDev: z.boolean().default(false),
})

export type CreateLocationPayload = z.infer<typeof createLocationSchema>
