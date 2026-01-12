// const ONE_SIGNAL_APP_ID = process.env.ONE_SIGNAL_APP_ID
// const ONE_SIGNAL_API_KEY = process.env.ONE_SIGNAL_API_KEY

// type SendPushArgs = {
//   title: string
//   body: string
//   userIds: string[]
//   data?: Record<string, unknown>
// }

// export async function sendPushNotification({
//   title,
//   body,
//   userIds,
//   data,
// }: SendPushArgs) {
//   if (!ONE_SIGNAL_APP_ID || !ONE_SIGNAL_API_KEY) return
//   if (!userIds || userIds.length === 0) return

//   const payload = {
//     app_id: ONE_SIGNAL_APP_ID,
//     headings: { en: title },
//     contents: { en: body },
//     include_external_user_ids: userIds,
//     data: data ?? {},
//   }

//   const res = await fetch('https://onesignal.com/api/v1/notifications', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Basic ${ONE_SIGNAL_API_KEY}`,
//     },
//     body: JSON.stringify(payload),
//   })

//   if (!res.ok) {
//     const text = await res.text()
//     throw new Error(`OneSignal error: ${res.status} ${text}`)
//   }

//   return res.json()
// }

const ONE_SIGNAL_APP_ID = process.env.ONE_SIGNAL_APP_ID
const ONE_SIGNAL_API_KEY = process.env.ONE_SIGNAL_API_KEY

type SendPushArgs = {
  title: string
  body: string
  userIds?: string[]
  data?: Record<string, unknown>
  url?: string
  sendToAll?: boolean
}

export async function sendPushNotification({
  title,
  body,
  userIds,
  data,
  url,
  sendToAll = false,
}: SendPushArgs) {
  if (!ONE_SIGNAL_APP_ID || !ONE_SIGNAL_API_KEY) {
    console.warn('OneSignal env vars missing')
    return
  }

  if (!sendToAll && (!userIds || userIds.length === 0)) {
    return
  }

  const payload: Record<string, unknown> = {
    app_id: ONE_SIGNAL_APP_ID,
    headings: { en: title },
    contents: { en: body },
  }

  if (sendToAll) {
    payload.included_segments = ['All']
  } else {
    payload.include_external_user_ids = userIds
  }

  if (data) payload.data = data
  if (url) payload.url = url

  const res = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${ONE_SIGNAL_API_KEY}`,
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`OneSignal error ${res.status}: ${text}`)
  }

  return res.json()
}
