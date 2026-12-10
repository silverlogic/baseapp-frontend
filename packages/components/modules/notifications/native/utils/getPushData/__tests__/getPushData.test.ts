import type * as Notifications from 'expo-notifications'

import { getPushData } from '..'
import { parsePushExtra } from '../../../../common/utils/pushPayload'

describe('getPushData', () => {
  const notification = (content: unknown, trigger: unknown) =>
    ({ request: { identifier: 'X', content, trigger } }) as unknown as Notifications.Notification

  const keys = { notification_id: 'N', verb: 'V', url: '/a', profile_id: 'P' }

  it('reads the full userInfo of an iOS push (content.data is null), without aps', () => {
    const data = getPushData(
      notification(
        { data: null },
        { type: 'push', payload: { aps: { alert: { title: 'T' }, badge: 2 }, ...keys } },
      ),
    )
    expect(data).toEqual(keys)
    expect(parsePushExtra(data)).toEqual({
      notificationId: 'N',
      verb: 'V',
      url: '/a',
      profileId: 'P',
    })
  })

  it('reads content.data of an Android push', () => {
    const data = getPushData(notification({ data: keys }, { type: 'push', remoteMessage: {} }))
    expect(parsePushExtra(data)).toEqual({
      notificationId: 'N',
      verb: 'V',
      url: '/a',
      profileId: 'P',
    })
  })

  it('returns null without data or a push trigger', () => {
    expect(getPushData(notification({ data: null }, null))).toBeNull()
  })
})
