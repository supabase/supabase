import Onesignal from 'npm:@onesignal/node-onesignal';
import { type SupabaseContext, SupabaseClient } from 'npm:@supabase/server@^1'
import { validatePushNotificationRequestV2  } from './validation.ts'
import { json, requireEnv } from '../helper.ts'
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

export const onesignalApiKey = requireEnv('ONESIGNAL_API_KEY')
export const onesignalAppId = requireEnv('ONESIGNAL_API_APP_ID')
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

/*
* Match unique identifiers :
* 1. firstly against Firebase Installation ID (FID)
* 2. secondly against auth.users UUID
*/
export const matchUserUniqueIdentifiers = async (
  uniqueIdentifiers: string[],
  supabaseAdmin: SupabaseClient)
  : Promise<{
  match?: BaseProcessingRecord[],
  error?: any
}> => {

  //get matching firebase references
  const { data: firebaseReferenceData, error: firebaseReferenceError } = await
    supabaseAdmin
    .schema('firebase')
    .from('reference')
    .select()
    .in('fid', uniqueIdentifiers)
    .is('stale_date', null)

  if (firebaseReferenceError)
    return { match: undefined, error: { error: firebaseReferenceError.message, code: firebaseReferenceError.code } }

  //match references to firebase ids
  let matched : BaseProcessingRecord[] = uniqueIdentifiers.map(u => {
    const matchedFirebaseInstallationId = (firebaseReferenceData as FirebaseReference[])
      .find(f => f.fid == u)
    return {
      unique_identifier: u,
      isFirebase: matchedFirebaseInstallationId !== undefined,
      firebaseReference: matchedFirebaseInstallationId,
      isSupabase: false,
      supabaseUser: undefined,
    }
  });

  //get matching supabase user ids
  const { data: usersData, error: usersError } = await
    supabaseAdmin
    .schema('firebase')
    .rpc('get_users', {
      p_user_ids: matched
        .filter(f => !f.isFirebase && UUID_REGEX.test(f.unique_identifier))
        .map(f => f.unique_identifier)
    })

  if (usersError)
    return { match: undefined, error: { error: usersError.message, code: usersError.code } }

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

  return { match: matched, error: undefined }
}

export const sendPushNotification = async (ctx: SupabaseContext, body: unknown): Promise<Response> => {
  const { supabaseAdmin } = ctx

  const validationResponse = validatePushNotificationRequestV2(body)
  if (!validationResponse.valid || validationResponse.value == null) {
    return json({ error: 'Invalid request', props: validationResponse.props }, 400)
  }
  const pushNotificationRequestV2 = validationResponse.value

  let {match: matched, error: matchError} = await matchUserUniqueIdentifiers(pushNotificationRequestV2.unique_identifier, supabaseAdmin)
  if (matchError) {
    return json(matchError, 500, ALLOWED_METHODS)
  }

  console.debug('matched unique identifiers against firebase reference data and supabase userids', matched)

  //send matching supabase users push notification via one signal.
  matched = await sendNotificationToOneSignal(matched as SendNotificationProcessingRecord[], pushNotificationRequestV2);

  console.debug('results of sending push notifications to oneSignal', matched)

  //send matching firebase users push notification via firebase messaging.
  matched = await sendNotificationToFirebase(matched as SendNotificationProcessingRecord[], pushNotificationRequestV2, supabaseAdmin);

  console.debug('results of sending push notifications to firebase', matched)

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
      const apiException: Onesignal.ApiException<unknown> = e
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

const oneSignalAppendTagsToExistingUser = async (externalId: string, newTags: Record<string, string>) : Promise<{error?: any}> => {
  const updateUserRequest = new Onesignal.UpdateUserRequest();
  updateUserRequest.properties = {
    tags: newTags, // Merges with existing tags; pass "" as a value to delete a specific tag
  };

  try {
    const updateUserResponse = await oneSignalApiClient.updateUser(
      onesignalAppId,
      'external_id', // or 'onesignal_id'
      externalId,
      updateUserRequest
    );
  } catch (e) {
    if (e instanceof Onesignal.ApiException) {
      const apiException: Onesignal.ApiException<unknown> = e
      console.error("updateUser failed: HTTP " + apiException.code, apiException.errorMessages, externalId);
      return {error: e};
    } else {
      console.error("updateUser failed:", e, externalId);
      return {error: e};
    }
  }

  return {};
}


export const tagTopicSubscription = async (ctx: SupabaseContext, tag : string) : Promise<Response> => {
  const { userClaims } = ctx

  if (!userClaims) return json({ error: 'Unauthorized' }, 401)
  if (!userClaims.id) return json({ error: 'Unauthorized' }, 401)

  const {error: appendTagResultError} = await oneSignalAppendTagsToExistingUser(userClaims.id,  {[tag]: "true"})
  if (appendTagResultError)
  {
    return json({ error: `Unexpected error appending tag; userId: ${userClaims.id}, tag: ${tag}` }, 500)
  }

  return json({"tagTopicSubscription": {}}, 200, ALLOWED_METHODS)
}

interface BaseProcessingRecord {
  unique_identifier: string,
  isFirebase: boolean,
  firebaseReference? : FirebaseReference | undefined,
  isSupabase: boolean,
  supabaseUser?: UserReference | undefined,
}

interface SendNotificationProcessingRecord extends BaseProcessingRecord {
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