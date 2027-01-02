# Troubleshooting template

**Category:** Support content.

**Reader question:** "Why is this failing, and how do I fix it?" A Fact (the symptom), a Process
(the cause), and a Procedure (the fix) ([Information types](../03-page-structure.md#information-types)).

A troubleshooting page covers one symptom: one error message or behavior a reader can search for.
Scope by symptom, not by product or extension, so readers and agents don't skim every heading to find
theirs. Agents read most of these pages and match words in the title, opening, and headings.

- **One symptom, several causes**: one page. Sort the causes in Diagnose, with one fix each.
- **One cause, several error messages**: one page, named for the most common message. List all of them in `errors`.
- **Two symptoms with different causes**: two pages. Link them if readers confuse them.
- **A list of "common issues"**: group by cause. Symptoms that one Fix section resolves share a page. Split one out when its fix differs, unless the exception under Headings applies. Also split one out when a KB article already covers it.

## Frontmatter

- `title`: the symptom in the reader's words, such as `Can't change the default privileges of supabase_admin`. Never `Troubleshooting <feature>`. Don't cap it at 35 characters, because the title is the symptom.
- `description`: one sentence of 150 to 160 characters naming the symptom and the fix.
- `topics`: `Troubleshooting`, plus the product area, such as `Database`.
- `errors`: for an error, one `code` and `message` for each one the reader can see, copied exactly. Omit it when there's no error.

## Headings, in order

```text
<opening, no heading>
## Overview               <- optional
## Diagnose
## Fix
## Verify
## Related resources
```

1. **Required**: Opening, no heading, in two to four sentences. Name the symptom as the reader sees it, with the exact error message in a `text` code block when there is one. Then give the cause in one sentence, and the fix in one sentence that links to the `## Fix` section.
2. **Optional**: `## Overview`, for only the background that decides which fix the reader picks. Link an explainer for the rest and `/docs` for product facts.
3. **Required**: `## Diagnose`. One H3 for each check, named for what it checks, with a command the reader can paste. End with `### Read the result`, a table that maps each result to a fix. Add a last `### Contact support` H3 when only Support can see the cause, listing what to include.
4. **Required**: `## Fix`. One H3 for each cause, named for the action, such as `### Move extensions out of the public schema`. Write each as a [procedure](./how-to-guide.md#procedure-principles) with a warning inside its step. With one cause, number the steps under the H2.
5. **Required**: `## Verify`. A numbered procedure with the output that means the fix worked, then one sentence on where to go if it didn't.
6. **Required**: `## Related resources`, last. Link the `/docs` page for the product facts and any confusable symptom, each with a reason.

Use the words on the reader's screen, with the error message exact. Don't open with `This page explains why…` or name an H3 `Step 1`.

**Several symptoms on one page:** when one Fix resolves them all, use the headings above. As an exception to the split rule, symptoms that come from one task, such as connecting with a token, and need their own fixes can share a page. Put them under `## Errors` with one H3 for each, named for the exact message. Give each H3 the same H4s, `Causes` or `Cause and fix`, `Fix` where it differs, and `Verify`, so no H4 stands alone. Give each repeated H4 its own ID, such as `#### Verify [#verify-max-client-connections]`, because headings with the same text produce duplicate IDs.

For the exception, the heading order is:

```text
<opening, no heading>
## Errors
### <exact error message>
#### Causes or Cause and fix
#### Fix                 <- where it differs
#### Verify
## Related resources
```

This replaces the `## Diagnose`, `## Fix`, and `## Verify` H2s. The opening links to `## Errors`. Under each error, Diagnose and Fix become the H4s above, and a check or a cause is a list item or bold label, not an H3. Add a `#### Read the result` H4 or a `#### Contact support` H4 only for an error that needs one.

## Example

Cut down from [Can't change the default privileges of supabase_admin](https://supabase.com/kb/troubleshooting/cant-change-the-default-privileges-of-supabase_admin-in-the-public-schema-448af9). Verify is illustrative.

````md
---
title: Can't change the default privileges of supabase_admin in the public schema
description: Learn why Postgres rejects a revoke of the supabase_admin default privileges in the public schema with error 42501, and how to change your own defaults instead.
topics:
  - Troubleshooting
  - Database
errors:
  - code: '42501'
    message: permission denied to change default privileges
---

Revoking the `supabase_admin` default privileges in `public` fails:

```text
ERROR:  42501: permission denied to change default privileges
```

The `postgres` role can't change defaults that belong to `supabase_admin`. To control the grants on your own objects, [change the defaults of `postgres`](#fix).

## Diagnose

### List the default privileges

To see which defaults apply to tables, run the following SQL:

```sql
select defaclrole::regrole as creator, defaclacl
from pg_default_acl
where defaclnamespace = 'public'::regnamespace
  and defaclobjtype = 'r';
```

### Read the result

| Result                            | What it means                  | Fix                                       |
| --------------------------------- | ------------------------------ | ----------------------------------------- |
| Rows for `supabase_admin`         | Supabase sets and keeps these. | Leave them.                               |
| Rows for `postgres` you want gone | You control these.             | [Change the defaults of `postgres`](#fix) |

## Fix

To remove the default grants on new tables in `public`:

1. Open the SQL Editor in your project.
2. Run the following SQL. The API roles can't access a new table until you grant them access.

   ```sql
   alter default privileges for role postgres in schema public
     revoke all on tables from anon, authenticated, service_role;
   ```

## Verify

To check the new default, run the list query again. No row for `postgres` lists the API roles on tables.

## Related resources

To read more about these defaults, see this page:

- [Securing your API](/docs/guides/api/securing-your-api#revoke-default-privileges): the Data API setting that changes the `postgres` defaults.
````

## Checklist

- [ ] One symptom, named in the title, with every error code and message in `errors`. On an exception page, each error is an H3 named for its exact message.
- [ ] The opening names the symptom, the cause, and the fix, and links to the fix, or to `## Errors` on an exception page.
- [ ] Each check and fix is copy-paste. With several checks or causes, each has an H3 named for what it does, or on an exception page, a list item under its error. Verify names the output that means it worked.
- [ ] Related resources come last, each with a reason.
