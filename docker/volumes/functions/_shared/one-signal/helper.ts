import Onesignal from 'npm:@onesignal/node-onesignal';
import { type SupabaseContext, SupabaseClient } from 'npm:@supabase/server@^1'
import { validatePushNotificationRequestV2  } from './validation.ts'
import { json } from '../helper.ts'
import { randomUUID } from 'node:crypto'
import { PushNotificationRequestV2, StringMap } from './models.ts'

import { cert, getApps, initializeApp } from "npm:firebase-admin/app";
import { getMessaging, MulticastMessage  } from "npm:firebase-admin/messaging";

// Initialize the default Firebase app once per worker. getApps() guards against
// "app already exists" when the module is re-evaluated in a warm worker.
if (getApps().length === 0) {
  const firebaseServiceAccount = Deno.env.get("FIREBASE_SERVICE_ACCOUNT")
  if (!firebaseServiceAccount) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set')
  initializeApp({ credential: cert(JSON.parse(firebaseServiceAccount)) })
}

export const onesignalApiKey = Deno.env.get('ONESIGNAL_API_KEY')
export const onesignalAppId = Deno.env.get('ONESIGNAL_API_APP_ID')
const configuration = Onesignal.createConfiguration({ restApiKey: onesignalApiKey });
export const oneSignalApiClient = new Onesignal.DefaultApi(configuration);

const ALLOWED_METHODS = 'GET, POST, OPTIONS'

// Canonical 8-4-4-4-12 hex UUID (any version), as stored in auth.users.id.
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const getConfig = async (): Promise<Response> => {
  return json({
    onesignalAppId
  }, 200, ALLOWED_METHODS)
}

export const sendPushNotification = async (ctx: SupabaseContext, body: unknown): Promise<Response> => {
  const { supabase } = ctx

  const validationResponse = validatePushNotificationRequestV2(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400)
  }

  const pushNotificationRequestV2 = validationResponse.value
  const { data: firebaseReferenceData, error: firebaseReferenceError } = await ctx
    .supabaseAdmin
    .schema('firebase')
    .from('reference')
    .select()
    .in('fid', pushNotificationRequestV2.unique_identifier ?? [])
    .is('stale_date', null)

  if (firebaseReferenceError)
    return json({ error: firebaseReferenceError.message, code: firebaseReferenceError.code }, 500, ALLOWED_METHODS)

  //match references to firebase ids
  let matched : SendNotificationProcessingRecord[] = pushNotificationRequestV2.unique_identifier.map(u => {
    const matchedFirebaseInstallationId = (firebaseReferenceData as FirebaseReference[])
      .find(f => f.fid == u)
    return {
      unique_identifier: u,
      isFirebase: matchedFirebaseInstallationId !== undefined,
      firebaseReference: matchedFirebaseInstallationId,
      isSupabase: false,
      supabaseUser: undefined,
      isSuccess: false,
    }
  });

  console.log('matched', matched)

  const { data: usersData, error: usersError } = await ctx
    .supabaseAdmin
    .schema('firebase')
    .rpc('get_users', {
      p_user_ids: matched
        .filter(f => !f.isFirebase && UUID_REGEX.test(f.unique_identifier))
        .map(f => f.unique_identifier)
    })

  if (usersError)
    return json({ error: usersError.message, code: usersError.code }, 500, ALLOWED_METHODS)

  //match references to supabase userIds
  matched = matched.map(u => {
    const matchedSupabaseUser = (usersData as UserReference[])
      .find(f => f.id == u.unique_identifier)
    return {...u, isSupabase: matchedSupabaseUser !== undefined, supabaseUser: matchedSupabaseUser !== undefined ? {
        id: matchedSupabaseUser.id,
        role: matchedSupabaseUser.role,
        email: matchedSupabaseUser.email,
      }: undefined }
  });

  console.log('matched', matched)

  //send matching supabase users push notification via one signal.
  matched = await sendNotificationToOneSignal(matched, pushNotificationRequestV2);

  console.log('matched', matched)

  //send matching firebase users push notification via firebase messaging.
  matched = await sendNotificationToFirebase(matched, pushNotificationRequestV2, ctx.supabaseAdmin);

  console.log('matched', matched)

  return json(matched, 200, ALLOWED_METHODS)
}

const sendNotificationToOneSignal = async (matched : SendNotificationProcessingRecord[],
                                          pushNotificationRequestV2: PushNotificationRequestV2): Promise<SendNotificationProcessingRecord[]> => {

  const notification = Object.assign(new Onesignal.Notification(), {
    target_channel: 'push',
    headings: pushNotificationRequestV2.headings,
    contents: pushNotificationRequestV2.contents,
    subtitle: pushNotificationRequestV2.subtitle,
    data: pushNotificationRequestV2.data,
    idempotency_key: pushNotificationRequestV2.idempotency_key || randomUUID(),
    include_aliases : {
      external_id: matched.filter(f => f.isFirebase).map(f => f.unique_identifier),
    }
  }, { app_id: onesignalAppId })

  let response : any;
  try {
    response = await oneSignalApiClient.createNotification(notification)
    if (!response.id) {
      console.warn("Notification was not sent:", response.errors);
    }
    if (response.errors) {
      console.log("Notification created:", response.id, "(partial failures:", response.errors, ")");
      return matched.map(f => {
        if (f.isSupabase)
        {
          f.errors = response.errors;
        }
        return {...f};
      })
    }
    console.log("Notification created:", response.id);
  } catch (e) {
    if (e instanceof Onesignal.ApiException) {
      const apiException :  Onesignal.ApiException = e
      console.error("createNotification failed: HTTP " + apiException.code, apiException.errorMessages);
    } else {
      throw e;
    }

    return matched.map(f => {
      if (f.isSupabase)
      {
        f.errors = e;
      }
      return {...f};
    })
  }

  return matched.map(f => {
    if (f.isSupabase)
    {
      f.isSuccess = true;
    }
    return {...f};
  })
}



/**
 * FCM has no per-language payload, so pick one string from a OneSignal-style
 * language map: English if present, otherwise the first non-empty value.
 */
const pickLocalizedText = (map: StringMap | undefined, preferred = 'en'): string | undefined => {
  if (!map) return undefined
  return map[preferred] || Object.values(map).find((v): v is string => typeof v === 'string' && v.length > 0)
}

/** FCM `data` values must all be strings; serialize anything else. */
const toFcmData = (data: Record<string, unknown> | undefined): Record<string, string> | undefined => {
  if (!data) return undefined
  return Object.fromEntries(
    Object.entries(data)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])
  )
}

const sendNotificationToFirebase = async (matched : SendNotificationProcessingRecord[],
                                           pushNotificationRequestV2: PushNotificationRequestV2,
                                          supabaseAdmin: SupabaseClient): Promise<SendNotificationProcessingRecord[]> => {

  const fids = matched.filter(f => f.isFirebase).map(f => f.unique_identifier)

  const message: MulticastMessage = {
    fids: fids,
    notification: {
      title: pickLocalizedText(pushNotificationRequestV2.headings),
      body: pickLocalizedText(pushNotificationRequestV2.contents),
    },
    data: toFcmData(pushNotificationRequestV2.data),
  };

  const response = await getMessaging().sendEachForMulticast(message);


  const invalidTokens: string[] = [];

  response.responses.forEach((resp, idx : number) => {
    const fid = fids[idx]
    const matchedIndex = matched.findIndex(f => f.unique_identifier === fid)

    if (!resp.success) {
      const code = resp.error?.code;
      // Clean up tokens that are no longer valid
      if (
        code === 'messaging/invalid-registration-token' ||
        code === 'messaging/registration-token-not-registered'||
        code === 'messaging/installation-id-not-registered'
      ) {
        invalidTokens.push(fid);
      }

      matched[matchedIndex] = {...matched[matchedIndex], errors: resp.error};
    } else {
      matched[matchedIndex] = {...matched[matchedIndex], isSuccess: true};
    }
  });

  console.debug('Remove stale tokens from DB:', invalidTokens);
  const { data: updateFirebaseReferenceData, error: updateFirebaseReferenceError } = await supabaseAdmin
    .schema('firebase')
    .from('reference')
    .update({
      stale_date: new Date()
    })
    .in('fid', invalidTokens)

  if (updateFirebaseReferenceError)
  {
    console.error('updateFirebaseReferenceError', updateFirebaseReferenceError);
  }

  return matched
}

interface SendNotificationProcessingRecord {
  unique_identifier: string,
  isFirebase: boolean,
  firebaseReference? : FirebaseReference | undefined,
  isSupabase: boolean,
  supabaseUser?: UserReference | undefined,
  isSuccess: boolean,
  errors?: any,
}

interface FirebaseReference {
  fid: string,
  email: string,
  user_id: string,
}

interface UserReference {
  id: string,
  email: string,
  role: string,
}