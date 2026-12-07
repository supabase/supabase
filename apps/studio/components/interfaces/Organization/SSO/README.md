# Organization SSO

The components in this folder render the organization SSO settings page (`/org/<slug>/sso`). An organization owner uses this page to connect a SAML 2.0 identity provider (IdP), set the email domains, map user attributes, and set the auto-join behavior for new users.

For the customer setup guides, refer to the [SSO docs](https://supabase.com/docs/guides/platform/sso).

## Components

- `SSOConfig.tsx`: The form. It loads the current provider and saves changes.
- `SSODomains.tsx`: The email domains. SP-initiated sign-in uses them to find the provider.
- `SSOMetadata.tsx`: The IdP metadata, as a URL or as an uploaded XML file.
- `AttributeMapping.tsx`: Maps SAML attributes to the user fields. It includes presets for some IdPs.
- `JoinOrganizationOnSignup.tsx`: The auto-join switch and the default role for new users.
- `SSOAdvancedSettings.tsx`: Optional settings, for example the ID-JAG issuer.

The SSO sign-in form is in `components/interfaces/SignIn/SignInSSOForm.tsx`.

## No-access role

The role select sends the API role name. The "No-access" label sends the value `None`. A user with this role is a member of the organization. The user cannot see any project until an admin gives the user a project role.

On the Team page, a member who has only the No-access role has no role IDs in the members response. `getMemberRoleIds` in `TeamSettings/TeamSettings.utils.ts` adds the No-access role for an accepted member (not a pending invite) who has no role IDs, if the organization has that role. The member row, the member actions and the Team page role filter use this function.

The Manage access panel does not use this function. For a member who has no role IDs, the panel opens with no rows and shows the hint "Members without any role have No-access". If an admin removes all roles and saves, the member has the No-access role. The confirmation dialog shows a No-access change only when a request changes the organization role.

Make sure that this stays correct if you change the member row, the member actions, the Manage access panel or the role filter.

## Test SSO changes manually

Use this procedure to test a change to SSO settings or to SSO sign-in from start to end. It uses a mock IdP that runs on your computer, so you do not need an account with a real IdP.

### Before you start

You need:

- A Studio environment in platform mode. Use a Vercel preview of your pull request, or run Studio locally against the platform API.
- An organization on the Team plan or higher. SSO is not available on lower plans.
- Make sure that the SSO page is visible in the organization menu.
- Owner access to that organization. Use an account that does not sign in through the SSO provider that you test.
- Docker.
- A second browser profile or a private window, for the test user.

### Step 1: Start a mock IdP

This procedure uses [BoxyHQ Mock SAML](https://github.com/boxyhq/mock-saml). Give the mock IdP its own entity ID and its own email domain. If you use values that another provider already uses, the save fails.

The examples use the domain `sso-test-example.com`. Use a different domain for each test setup.

```sh
mkdir -p ~/mock-saml && cd ~/mock-saml
openssl req -x509 -newkey rsa:2048 -keyout key.pem -out public.crt \
  -sha256 -days 3650 -nodes -subj "/CN=mock-saml-local"
docker run -d --name mock-saml -p 4000:4000 \
  -e APP_URL=http://localhost:4000 \
  -e ENTITY_ID=https://mock-saml.local/sso-test-example \
  -e PUBLIC_KEY="$(base64 < public.crt | tr -d '\n')" \
  -e PRIVATE_KEY="$(base64 < key.pem | tr -d '\n')" \
  -e ALLOWED_EMAIL_DOMAINS=sso-test-example.com \
  boxyhq/mock-saml
curl -s http://localhost:4000/api/saml/metadata -o idp-metadata.xml
```

Make sure that `idp-metadata.xml` contains the `entityID` that you set.

The mock IdP does not have to be reachable from the internet. The browser carries the SAML messages between the IdP and Supabase.

### Step 2: Configure SSO

1. Open `/org/<slug>/sso` as the organization owner.
2. Turn on **Enable Single Sign-On**. Then turn on **Enable SP-initiated login**. Studio shows **Email Domains** only after you turn on both switches.
3. Set these values:
   - **Email Domains**: `sso-test-example.com`
   - **Metadata**: Open the **Upload file** tab. Select **Upload XML** and choose `idp-metadata.xml`. Do not use the URL tab. Supabase cannot get the metadata from `localhost`.
   - **Attribute mapping**: Set `email` to `email`. Optionally, set `first_name` to `firstName` and `last_name` to `lastName`.
   - **Automatically add users to organization on sign up**: On, if you test auto-join. Then select the **Default role on join**.
4. Save the changes.
5. Reload the page. Make sure that all the values stay the same.

### Step 3: Sign in as a new SSO user

1. In the private window, open `/sign-in-sso`.
2. Enter a new email address in the test domain, for example `alice@sso-test-example.com`.
3. The mock IdP opens. Sign in. The mock IdP accepts any password.
4. Make sure that Studio opens and that the user is signed in.

Use a new email address for each test of auto-join. Auto-join applies only to users who are not yet members of the organization.

### Step 4: Check the result

As the organization owner, open the Team page and make sure that:

- The new user is in the list, with the SSO badge.
- The role column shows the default role that you selected.
- **Manage access** shows the same role.

As the new user, make sure that the organization is visible and that the user has the correct access. For example, a No-access user sees no projects and cannot create a project. After you give the user a role on one project, the user can see that project only.

### Step 5: Clean up

1. Remove the SSO provider from the organization, or delete the test organization.
2. Stop the mock IdP and delete its keys:

   ```sh
   docker rm -f mock-saml
   rm -rf ~/mock-saml
   ```

## Troubleshooting

| Problem                                                                    | Possible cause                                                                                                                               |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| The save fails and says that the domain or the entity ID is already in use | Another provider uses the same value. Change `ALLOWED_EMAIL_DOMAINS` or `ENTITY_ID`, restart the container, and download the metadata again. |
| The SSO sign-in page does not send you to the mock IdP                     | The email domain does not match a domain in the SSO settings, **Enable SP-initiated login** is off, or the provider is disabled.             |
| The new user is not added to the organization                              | Auto-join was off when the user signed in for the first time, or the user was already a member.                                              |
| The new user gets a different role than the one you selected               | The role was not saved. Reload the SSO settings and check the default role.                                                                  |
