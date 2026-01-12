// app/api/notifications/route.ts
import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'
import { sendPushNotification } from '@/lib/onesignal'

type TargetType = 'all' | 'franchise' | 'location' | 'user'

type CreateNotificationBody = {
  title: string
  body: string
  category?: string | null
  image_url?: string | null
  target_type: TargetType
  target_value?: string | null
  expires_at?: string | null
  created_by?: string | null
}

/**
 * GET /api/notifications
 * Fetch all notifications from the database
 */
export async function GET() {
  try {
    const supabase = createAdminClient

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: notifications, error } = await (supabase as any)
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) {
      console.error('Error fetching notifications:', error)
      return NextResponse.json(
        {
          error: 'Failed to fetch notifications',
          details: error.message,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      notifications: notifications || [],
    })
  } catch (err) {
    console.error('Unexpected error in GET /api/notifications:', err)
    return NextResponse.json(
      {
        error: 'Unexpected server error',
        details: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/notifications
 */
export async function POST(req: Request) {
  try {
    const payload = (await req.json()) as CreateNotificationBody

    const {
      title,
      body,
      category,
      image_url,
      target_type,
      target_value,
      expires_at,
      created_by,
    } = payload

    if (!title || !body || !target_type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const supabase = createAdminClient

    /* -----------------------------------------------------
     * 1. Insert notification
     * --------------------------------------------------- */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: notification, error: notificationError } = await (supabase as any)
      .from('notifications')
      .insert({
        title,
        body,
        category: category ?? null,
        image_url: image_url ?? null,
        target_type,
        target_value: target_value ?? null,
        created_by: created_by ?? null,
        expires_at: expires_at ?? null,
      })
      .select('id')
      .single()

    if (notificationError || !notification) {
      console.error('Supabase error creating notification:', notificationError)
      return NextResponse.json(
        {
          error: 'Failed to create notification',
          details: notificationError?.message,
          code: notificationError?.code,
        },
        { status: 500 }
      )
    }

    /* -----------------------------------------------------
     * 2. Resolve target users
     * --------------------------------------------------- */
    let userIds: string[] = []

    if (target_type === 'all') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('user_id')

      if (error) {
        console.error('Error resolving all users:', error)
        return NextResponse.json(
          { error: 'Failed to resolve users', details: error.message },
          { status: 500 }
        )
      }
      await sendPushNotification({
    title,
    body,
    sendToAll: true,
    data: { notification_id: notification.id },
  })
      userIds = (data || [])
        .map((row: any) => row.user_id?.toString())
        .filter(Boolean)
    }

    if (target_type === 'franchise') {
      if (!target_value) {
        return NextResponse.json(
          { error: 'target_value required for franchise target' },
          { status: 400 }
        )
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('user_id')
        .eq('franchise_id', target_value)

      if (error) {
        console.error('Error resolving franchise users:', error)
        return NextResponse.json(
          { error: 'Failed to resolve franchise users', details: error.message },
          { status: 500 }
        )
      }

      userIds = (data || [])
        .map((row: any) => row.user_id?.toString())
        .filter(Boolean)
    }

    if (target_type === 'location') {
      if (!target_value) {
        return NextResponse.json(
          { error: 'target_value required for location target' },
          { status: 400 }
        )
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('user_id')
        .eq('location_id', target_value)

      if (error) {
        console.error('Error resolving location users:', error)
        return NextResponse.json(
          { error: 'Failed to resolve location users', details: error.message },
          { status: 500 }
        )
      }

      userIds = (data || [])
        .map((row: any) => row.user_id?.toString())
        .filter(Boolean)
    }

    if (target_type === 'user') {
      if (!target_value) {
        return NextResponse.json(
          { error: 'target_value required for user target' },
          { status: 400 }
        )
      }

      // user_id is TEXT, target_value is UUID → cast to string
      userIds = [target_value.toString()]
    }

    /* -----------------------------------------------------
     * 3. Insert user_notifications
     * --------------------------------------------------- */
    if (userIds.length > 0) {
      const rows = userIds.map((userId) => ({
        user_id: userId,
        notification_id: notification.id,
        read_at: null,
      }))

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: fanoutError } = await (supabase as any)
        .from('user_notifications')
        .insert(rows)

      if (fanoutError) {
        console.error('Error inserting user_notifications:', fanoutError)
        return NextResponse.json(
          {
            error: 'Failed to deliver notification',
            details: fanoutError.message,
          },
          { status: 500 }
        )
      }

      /* -----------------------------------------------------
       * 4. Send push notification via OneSignal (best-effort)
       * --------------------------------------------------- */
      try {
        await sendPushNotification({
          title,
          body,
          userIds,
          data: {
            notification_id: notification.id,
            category,
            target_type,
            target_value,
          },
        })
      } catch (err) {
        console.error('OneSignal push failed:', err)
        // don't fail the request on push failure
      }
    }

    return NextResponse.json({
      success: true,
      notification_id: notification.id,
      delivered_to: userIds.length,
    })
  } catch (err) {
    console.error('Unexpected error in POST /api/notifications:', err)
    return NextResponse.json(
      {
        error: 'Unexpected server error',
        details: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
