import type { Messaging } from 'npm:firebase-admin/messaging'
import type { FirebaseSender } from '../ports.ts'

/** FirebaseSender over a firebase-admin Messaging instance (getMessaging(app)). */
export const createFirebaseSender = (messaging: Pick<Messaging, 'sendEachForMulticast'>): FirebaseSender => ({
  sendToFids: (message) => messaging.sendEachForMulticast(message),
})
