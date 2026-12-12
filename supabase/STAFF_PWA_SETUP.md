# Staff workspace and patient PWA

## Supabase and deployment

1. In the intended Supabase project, open **SQL Editor → New query**. Paste and run the complete [migration](migrations/20261212000015_staff_settings_and_patient_notifications.sql). Its final queries report four RLS-enabled notification tables and seven routines. The migration can be rerun and preserves existing rows and role assignments. Apply it to a staging project before production.
2. Deploy the **patient-notifications** Edge Function from this repository with `supabase functions deploy patient-notifications --project-ref YOUR_PROJECT_REF --no-verify-jwt`. The function verifies the Supabase bearer token and active database role using the shared authentication helper. The gateway flag disables only its legacy JWT check.
3. For **in-app announcements**, deploy the frontend after steps 1–2. Existing frontend Supabase URL and publishable/anon key settings still apply. No new `VITE_*` variables are required.
4. For **device push**, generate one VAPID key pair per environment using `npx --yes web-push generate-vapid-keys`. In Supabase **Edge Functions → Secrets**, set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` using a monitored `mailto:` contact. Keep the private key out of Git, Vercel frontend variables and chat. The function returns only the public key to signed-in patients. Changing this pair requires patients to re-enable notifications.
5. Use HTTPS for production. If the project's `ALLOWED_ORIGIN` secret is configured, ensure it matches the deployed website's exact origin for Edge Function calls. Keep PDF storage and payment credentials in their existing server configuration.

## Staging verification

- **Admin** — Verify queue activity, counts from the ledger and action links. Save and reload a staging setting. Check the saved value and corresponding audit entry. Verify staff list and audit actor/date filters.
- **Reception and doctor** — Use a fictional patient. Register a walk-in and issue a token, check in an appointment, record a permitted counter payment, call the patient, complete the consultation and verify a test document. Try the admin-only notification route from a non-admin account.
- **Pathology** — Find a test order by its order number or name. Confirm it, collect a sample, receive or reject it, preview and upload a fixture PDF, verify via an eligible second account if required, then release. Confirm it appears in both patient report views. Edit a test and package and check collections and receipts.
- **Installation** — Open the HTTPS site in Chrome or Edge and click **Install app**. On supported iOS/iPadOS devices, use Safari Share → Add to Home Screen and launch from the icon. Verify the standalone window and the app icon. The browser controls prompting and may decline to offer its native installation dialog.
- **Offline and updates** — After the worker installs, reload the home page, navigate to a public page, and disable the network. Reload the public page and try a private URL such as `/patient/reports`. Reconnect and confirm sign-in and ordinary navigation work. Deploy another staging build; accept **Update app** after saving current work. Sign out and sign in with another test account and check that the other user's records and read receipts cannot be read.
- **Push** — In the installed app, sign into a test patient and open **Notifications → Enable notifications**. In staging, sign in as Super Admin, choose **Patient inbox + opted-in installed devices**, preview, and send a generic test message. Check provider counts, the device alert, and the authenticated inbox after tapping the alert. Check **Mark as read**, disable on the device or sign out, then verify subsequent sends omit that subscription. Deliveries accepted by a provider do not establish device delivery or reads.

## Offline behavior and limits

The service worker precaches the app shell, selected public pages' bundles, fonts and icons. Home, About, Doctors, Services, Journey, Facilities, Gallery, Contact and public information pages can open after the worker installs. Public photos need a prior successful load to appear offline. Hospital details may be stale while offline. The app fetches fresh content and rechecks the account when it reconnects.

Patient and staff pages, booking, payments, orders, PDFs, verification, notifications and uploads require connectivity. The worker does not cache API responses, signed links or documents and never queues payment or booking writes. An offline reload of a protected route shows the offline screen. A page that was already open may lose unsaved input when the connection drops, so refresh and confirm server state before retrying a transaction.

Only authenticated patients using an installed app can opt in to device push in the UI. The inbox is independent of device permission and account-specific read state. A push carries only the announcement identifier and opens the protected inbox. The inbox entry carries the selected destination. There is one general patient audience and no clinical targeting or push images. Logout tries to remove the server record and browser subscription. If the device is offline and both removal requests fail, disable notifications from device settings or reconnect and unsubscribe.

Large sends use short, idempotent batches. If an admin closes the workspace before all batches have started, **Resume push** in history continues queued targets. Interrupted sends with an uncertain provider response show **Unknown** instead of being sent a second time. Check provider counts rather than using browser alert appearance as a delivery guarantee.

Installed touch layouts use `touch-action: manipulation` on interactive controls to reduce accidental double-tap zoom. Pinch zoom and normal scrolling remain available for accessibility. Native installation, push and device gesture behavior should be tested on target Android and iOS hardware before rollout.
