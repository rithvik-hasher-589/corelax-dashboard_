import { NextRequest, NextResponse } from 'next/server'
import admin from 'firebase-admin'
import { queryUntypedTable } from '@/lib/supabaseAdmin'

type NotificationRow = {
  id: string
  title: string
  body: string
}

type UserIdRow = {
  id: string
}

type FcmTokenRow = {
  token: string | null
}

declare global {
  // eslint-disable-next-line no-var
  var __firebaseAdminApp: admin.app.App | undefined
}

function getFirebaseApp(): admin.app.App {
  if (global.__firebaseAdminApp) return global.__firebaseAdminApp
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!raw) throw new Error('Missing FIREBASE_SERVICE_ACCOUNT env (JSON string) for Firebase Admin')
  const serviceAccount = JSON.parse(raw) as admin.ServiceAccount
  global.__firebaseAdminApp = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  })
  return global.__firebaseAdminApp
}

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
    const { data: notificationRow, error: notifErr } = await queryUntypedTable<NotificationRow>('notifications')
      .insert([{ title, body: messageBody }])
      .select('id, title, body')
      .single()

    if (notifErr || !notificationRow) {
      console.error('Insert notification error:', notifErr)
      return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 })
    }
    const notification = notificationRow

    // 2) Resolve target users
    let userIds: string[] = []
    if (target.type === 'all') {
      const usersRes = await queryUntypedTable<UserIdRow>('users').select('id')
      if (usersRes.error) throw usersRes.error
      userIds = (usersRes.data || []).map((u) => u.id)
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
    const { error: unErr } = await queryUntypedTable('user_notifications').insert(userNotifications)
    if (unErr) console.warn('user_notifications insert warning:', unErr)

    // 4) Fetch FCM tokens for those users
    const { data: tokenRows, error: tokenErr } = await queryUntypedTable<FcmTokenRow>('fcm_tokens')
      .select('user_id, token')
      .in('user_id', userIds)
    if (tokenErr) throw tokenErr

    const tokens: string[] = (tokenRows || [])
      .map((r) => r.token)
      .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)

    if (tokens.length === 0) {
      return NextResponse.json({ message: 'No FCM tokens found', notification_id: notification.id })
    }

    // 5) Send push via Firebase Admin
    const messaging = getFirebaseApp().messaging()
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
      await queryUntypedTable('fcm_tokens').delete().in('token', deleteTokenCandidates)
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
