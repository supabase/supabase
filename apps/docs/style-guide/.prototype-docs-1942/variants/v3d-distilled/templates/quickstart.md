# Quickstart checklist

Framework app reading Supabase data.

```text
## Prerequisites                                                               <- optional
## 1. Create a Supabase project                                                <- partial
## 2. Set up your database                                                     <- partial
## 3. Create a <Framework> app [#create-an-app]
## 4. Set up AI tooling (optional) [#set-up-ai-tooling]
## 5. Install the Supabase client library [#install-the-client-library]        <- optional
## 6. Declare Supabase environment variables [#declare-environment-variables]
## 7. Create the Supabase client [#create-the-client]                          <- optional
## 8. Query data from the app [#query-data]
## 9. Start the app [#start-the-app]
## Production requirements                                                     <- partial
## Next steps
```

Frontmatter (no `description`):

- `title`: `Use Supabase with <Framework>`, 35 characters or fewer.
- `subtitle`: one sentence starting `Learn how to`.
- `breadcrumb`: `Framework Quickstarts`.

Checklist:

- [ ] Page starts with `<AiPrompt id="<slug>" />`; slug added to `ai-prompts.data.ts`.
- [ ] Gapless numbering, IDs as shown.
- [ ] Shared steps use their partials, never copied text.
- [ ] Credentials from environment variables, after an `Open Connect panel` button.
- [ ] Queries handle errors; writes add grants and RLS earlier.
- [ ] Next steps: Auth, importing data, Storage, then UI Library if supported.
- [ ] Page added to `NavigationMenu.constants.ts`.
