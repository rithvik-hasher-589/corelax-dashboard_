import { NextRequest, NextResponse } from 'next/server'
import admin from 'firebase-admin'
import { createAdminClient } from '@/lib/supabaseAdmin'
import { Database } from '@/types/supabase'

// Use the same pattern as other routes in the app router
const supabase = createAdminClient

if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
  throw new Error('Missing FIREBASE_SERVICE_ACCOUNT env (JSON string) for Firebase Admin')
}

declare global {
  // eslint-disable-next-line no-var
  var __firebaseAdminApp: admin.app.App | undefined
}
if (!global.__firebaseAdminApp) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT as string)
  global.__firebaseAdminApp = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount as admin.ServiceAccount)
  })
}
const firebaseApp = global.__firebaseAdminApp!

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, body: messageBody, target } = body as {
      title: string
      body: string
      target: { type: 'all' | 'user_ids'; user_ids?: string[] }
    }

    if (!title || !messageBody || !target) {
      return NextResponse.json({ error: 'Missing payload' }, { status: 400 })
    }

    // 1) Insert into notifications
    const { data: notificationRow, error: notifErr } = await (supabase as any)
      .from<Database['public']['Tables']['notifications']['Row']>('notifications')
      .insert([{ title, body: messageBody }])
      .select()
      .single()

    if (notifErr || !notificationRow) {
      console.error('Insert notification error:', notifErr)
      return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 })
    }
    const notification = notificationRow

    // 2) Resolve target users
    let userIds: string[] = []
    if (target.type === 'all') {
      const usersRes = await (supabase as any).from('users').select('id')
      if (usersRes.error) throw usersRes.error
      userIds = (usersRes.data || []).map((u: any) => u.id)
    } else if (target.type === 'user_ids') {
      userIds = (target.user_ids || []).filter(Boolean)
    }

    if (userIds.length === 0) {
      return NextResponse.json({ message: 'No target users resolved', notification_id: notification.id })
    }

    // 3) Insert into user_notifications (bulk)
    const userNotifications = userIds.map((uid) => ({
      user_id: uid,
      notification_id: notification.id,
      read: false
    }))
    const { error: unErr } = await (supabase as any).from('user_notifications').insert(userNotifications)
    if (unErr) console.warn('user_notifications insert warning:', unErr)

    // 4) Fetch FCM tokens for those users
    const { data: tokenRows, error: tokenErr } = await (supabase as any)
      .from('fcm_tokens')
      .select('user_id, token')
      .in('user_id', userIds)
    if (tokenErr) throw tokenErr

    const tokens = (tokenRows || [])
      .map((r: any) => r.token)
      .filter((t: string | null | undefined) => typeof t === 'string' && t.trim().length > 0)

    if (tokens.length === 0) {
      return NextResponse.json({ message: 'No FCM tokens found', notification_id: notification.id })
    }

    // 5) Send push via Firebase Admin
    const messaging = firebaseApp.messaging()
    const chunkSize = 500
    let successCount = 0
    let failureCount = 0
    const deleteTokenCandidates: string[] = []

    for (let i = 0; i < tokens.length; i += chunkSize) {
      const chunk = tokens.slice(i, i + chunkSize)
      const multicastResponse = await messaging.sendEachForMulticast({
        tokens: chunk,
        notification: { title: notification.title, body: notification.body },
        data: { notification_id: String(notification.id) }
      })

      successCount += multicastResponse.successCount
      failureCount += multicastResponse.failureCount

      multicastResponse.responses.forEach((resp, idx) => {
        if (!resp.success) {
          const err = resp.error
          const tok = chunk[idx]
          if (err && /registration-token-not-registered|invalid-registration-token/i.test(String(err))) {
            deleteTokenCandidates.push(tok)
          }
        }
      })
    }

    // Optional: remove invalid tokens from DB
    if (deleteTokenCandidates.length > 0) {
      await (supabase as any).from('fcm_tokens').delete().in('token', deleteTokenCandidates)
    }

    console.info('Push send result:', { successCount, failureCount })

    return NextResponse.json({
      notification_id: notification.id,
      successCount,
      failureCount,
      totalTokens: tokens.length
    })
  } catch (err) {
    console.error('send-notification error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
