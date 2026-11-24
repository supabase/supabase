import { withSupabase, type SupabaseContext } from 'npm:@supabase/server@^1'
import { initializeApp, cert } from "npm:firebase-admin/app";
import { getMessaging } from "npm:firebase-admin/messaging";

// Load your service account JSON (e.g., from an environment variable)


export default {
  fetch: withSupabase({ auth: 'user' }, async (req : Request, ctx : SupabaseContext) => {
    const { supabase, supabaseAdmin, userClaims, jwtClaims, authMode } = ctx

    const mickey = Deno.env.get("MICKEY")
    console.log(`mickey:`, mickey)

    const firebaseServiceAccount = Deno.env.get("FIREBASE_SERVICE_ACCOUNT")
    console.log(`firebaseServiceAccount:`, firebaseServiceAccount)
    const serviceAccount = JSON.parse(firebaseServiceAccount!);
    console.log(`serviceAccount:`, serviceAccount)

    console.log(`userClaims:`, userClaims)
    console.log(`serviceAccount:`, serviceAccount)

    initializeApp({
      credential: cert(serviceAccount),
    });

    const messaging = getMessaging();


    // 2. Send a notification to a topic or specific token
    const messageId = await messaging.send({
      // topic: "topic_sports",
      notification: {
        title: "Goal Scored!",
        body: "Check out the live match updates.",
      },
      data: { "some": "thing" },
      webpush: {
        fcmOptions: {
          link: "https://example.com",
        },
      },
      fid: "cjL95CIVK9Y9pxzt5Mr7xJ"
      // token: "csJZK8IDCX2aBmcn8gH7qV:APA91bGnsgGpatwisElBAgKI_tlz0K3ADaQiwhkIomG4asCK7iig_jXK_1-cqaJB65uhrw0q467QTbRPPEzRJPmvnczoQozk8m19zDntEK7SARmJjDfivQk",
    });

    console.log("Sent message ID:", messageId);

    return Response.json({ messageId })

  })
}