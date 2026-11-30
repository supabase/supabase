# Draft consent preview

Before marking the PR ready, remove the local and staging scenario menu and its feature-flag bypass from `authorize.tsx`. This includes `CONSENT_PREVIEWS`, the preview-specific remount key, and the dropdown imports. Keep fixture routes that reviewers or tests still need behind the normal scoped OAuth flag.

Remove this marker in the same change. Confirm the live data source and the required consent disclosures before calling the flow ready to ship.

Database readiness checks currently run asynchronously against fixtures through `checkPreviewDatabaseAccess`. They use the proposed `issues[]` and `enables_ssl` response shape. Replace this preview boundary with the typed database-access query once its endpoint is generated. Keep the pending, failed, retry, and authorization guards. Organization-wide grants now load every project page separately from picker search and wait for the complete list and all readiness checks. The page query uses the existing projects endpoint; the preview uses the same pagination loop with fixture pages. Connect the readiness checks to the generated endpoint when available.
