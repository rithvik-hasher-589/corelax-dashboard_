// // // app/api/devices/route.ts
// // import { NextRequest, NextResponse } from 'next/server'
// // import { createAdminClient } from '@/lib/supabaseAdmin'

// // export async function POST(req: NextRequest) {
// //   try {
// //     const body = await req.json()
// //     const { device_id, device_type } = body

// //     if (!device_id) {
// //       return NextResponse.json({ error: 'device_id is required' }, { status: 400 })
// //     }

// //     // create admin supabase client
// //     const supabase = createAdminClient

// //     // Upsert-like behavior: try insert, if unique constraint (23505) return existing device
// //     // Supabase JS has upsert, but using insert + handling duplicate key is fine.
// //     const { data, error } = await supabase
// //       .from('devices' as any)
// //       .insert({
// //         // Do not set `id` with a non-UUID string; let DB default generate UUID
// //         device_id: device_id,
// //         device_type: device_type ?? null,
// //       })
// //       .select('*')
// //       .single()

// //     if (error) {
// //       // Unique violation -> fetch existing device and return it
// //       if (error?.code === '23505' || /unique/i.test(error.message || '')) {
// //         const { data: existing, error: fetchErr } = await supabase
// //           .from('devices' as any)
// //           .select('*')
// //           .eq('device_id', device_id)
// //           .maybeSingle()

// //         if (fetchErr) {
// //           console.error('POST /api/devices fetch existing error', fetchErr)
// //           return NextResponse.json({ error: fetchErr.message ?? 'Failed to fetch existing device' }, { status: 500 })
// //         }
// //         return NextResponse.json({ device: existing }, { status: 200 })
// //       }

// //       console.error('POST /api/devices error', error)
// //       return NextResponse.json({ error: error.message ?? 'Failed to create device' }, { status: 500 })
// //     }

// //     return NextResponse.json({ device: data }, { status: 201 })
// //   } catch (err) {
// //     console.error('Unexpected POST /api/devices', err)
// //     return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
// //   }
// // }

// // app/api/devices/route.ts
// import { NextRequest, NextResponse } from 'next/server'
// import { createAdminClient } from '@/lib/supabaseAdmin'

// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json()
//     const { device_id, device_type } = body as {
//       device_id?: string
//       device_type?: string
//     }

//     if (!device_id) {
//       return NextResponse.json(
//         { error: 'device_id is required' },
//         { status: 400 }
//       )
//     }

//     // ✅ Call the function
//     const supabase = createAdminClient()

//     const { data, error } = await supabase
//       .from('devices')
//       .insert({
//         device_id,
//         device_type: device_type ?? null,
//       })
//       .select('*')
//       .single()

//     if (error) {
//       if (error.code === '23505' || /unique/i.test(error.message || '')) {
//         const { data: existing, error: fetchErr } = await supabase
//           .from('devices')
//           .select('*')
//           .eq('device_id', device_id)
//           .maybeSingle()

//         if (fetchErr) {
//           console.error('POST /api/devices fetch existing error', fetchErr)
//           return NextResponse.json(
//             { error: fetchErr.message ?? 'Failed to fetch existing device' },
//             { status: 500 }
//           )
//         }

//         return NextResponse.json({ device: existing }, { status: 200 })
//       }

//       console.error('POST /api/devices error', error)
//       return NextResponse.json(
//         { error: error.message ?? 'Failed to create device' },
//         { status: 500 }
//       )
//     }

//     return NextResponse.json({ device: data }, { status: 201 })
//   } catch (err) {
//     console.error('Unexpected POST /api/devices', err)
//     return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
//   }
// }

// app/api/devices/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { queryUntypedTable } from '@/lib/supabaseAdmin'

type DeviceRow = {
  id: string
  device_id: string
  device_type: string | null
  created_at: string
  updated_at: string
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { device_id, device_type } = body as {
      device_id?: string
      device_type?: string
    }

    if (!device_id) {
      return NextResponse.json(
        { error: 'device_id is required' },
        { status: 400 }
      )
    }

    const { data, error } = await queryUntypedTable<DeviceRow>('devices')
      .insert({
        device_id,
        device_type: device_type ?? null,
      })
      .select('*')
      .single()

    if (error) {
      if (error.code === '23505' || /unique/i.test(error.message || '')) {
        const { data: existing, error: fetchErr } = await queryUntypedTable<DeviceRow>('devices')
          .select('*')
          .eq('device_id', device_id)
          .maybeSingle()

        if (fetchErr) {
          console.error('POST /api/devices fetch existing error', fetchErr)
          return NextResponse.json(
            { error: fetchErr.message ?? 'Failed to fetch existing device' },
            { status: 500 }
          )
        }

        return NextResponse.json({ device: existing }, { status: 200 })
      }

      console.error('POST /api/devices error', error)
      return NextResponse.json(
        { error: error.message ?? 'Failed to create device' },
        { status: 500 }
      )
    }

    return NextResponse.json({ device: data }, { status: 201 })
  } catch (err) {
    console.error('Unexpected POST /api/devices', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}
