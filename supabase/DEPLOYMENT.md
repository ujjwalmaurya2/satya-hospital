# Razorpay and private Cloudflare R2 setup

Use a staging Supabase project, Razorpay Test Mode and a separate private R2 bucket to exercise the full workflow before enabling it on the hospital site.

## 1. Configure accounts and secrets

| Setting | Where to enter it |
| --- | --- |
| Supabase URL and public anon or publishable key | Local `.env` or frontend host as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` |
| Razorpay Key ID and Key Secret | Supabase Edge secrets as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` |
| Razorpay webhook secret | Same value in the Razorpay webhook settings and Supabase Edge as `RAZORPAY_WEBHOOK_SECRET` |
| Cloudflare account ID, bucket name and R2 S3 access keys | Supabase Edge as `R2_ACCOUNT_ID`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` |
| Website origin | Supabase Edge as `ALLOWED_ORIGIN`, e.g. `https://satya-hospital-zeta.vercel.app` |
| Google OAuth Client ID and Client Secret, if configuring Google sign-in | Supabase Auth → Sign In / Providers → Google. Use the callback URL shown there in Google Cloud and allow the site's app redirect in Supabase Auth. |

Create a **Standard** R2 bucket with public access disabled. Create R2 S3 credentials with **Object Read & Write** scoped to that bucket. Keep the `r2.dev` public URL and public custom domains disabled. R2 Standard includes 10 GB-month of free storage. Request and storage usage beyond the free tier can incur charges. [R2 credentials](https://developers.cloudflare.com/r2/api/tokens/) · [R2 pricing](https://developers.cloudflare.com/r2/pricing/)

Razorpay uses a Key ID and Key Secret. Checkout receives the Key ID from the Edge Function. The Key Secret, webhook secret, R2 secret and Supabase service role stay on the server. Supabase supplies the backend's `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to deployed functions. [Razorpay Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) · [Supabase Edge secrets](https://supabase.com/docs/guides/functions/secrets) · [Google Auth](https://supabase.com/docs/guides/auth/social-login/auth-google)

## 2. Apply the database migration and deploy

From the repository root, using the Supabase CLI and PowerShell.

```powershell
Copy-Item supabase/.env.edge.example supabase/.env.edge.local
# Fill in supabase/.env.edge.local before continuing.
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase migration list
supabase db push --dry-run
supabase db push
supabase secrets set --env-file supabase/.env.edge.local

supabase functions deploy opd-create-order
supabase functions deploy opd-verify-payment
supabase functions deploy lab-create-order
supabase functions deploy lab-verify-payment
supabase functions deploy razorpay-webhook
supabase functions deploy private-documents
```

If the existing database was set up through SQL Editor, compare the migration history with its schema before pushing. With the previous migrations already applied, run [20261209000014_private_r2_documents.sql](migrations/20261209000014_private_r2_documents.sql) once in SQL Editor if that is how you manage schema changes. [Supabase database migrations](https://supabase.com/docs/guides/deployment/database-migrations)

`supabase/config.toml` sets authentication for each deployed function. The user-facing handlers verify the Supabase bearer token inside the function. The webhook verifies the Razorpay signature against the raw request body.

## 3. Connect and test Razorpay

1. In Razorpay Test Mode, add `https://YOUR_PROJECT_REF.supabase.co/functions/v1/razorpay-webhook` with the configured webhook secret. Subscribe to `payment.captured`, `order.paid` and `payment.failed`. [Razorpay webhook setup and signature testing](https://razorpay.com/docs/webhooks/validate-test/)
2. In the staging database's active `hospital_settings` row, set the intended positive `consultation_fee` and configure `is_policy_approved_by_hospital`, `is_online_payment_enabled` and `lab_online_payment_enabled` for testing. In production, mark the policy approved only after the hospital has approved its fee, cancellation and refund terms.
3. Using synthetic patient records, make one OPD test payment and one lab test payment. Check the OPD token, lab confirmation and one Razorpay ledger entry per payment. Also test abandoning Checkout and a successful payment where the browser closes before the callback.
4. For production, use the separate Live Mode Key ID, Key Secret and webhook settings. After testing, enable the OPD and lab payment flags on the production project's active settings row. The staff counter continues to support its existing cash and UPI entries.

## 4. Enable R2 and verify document access

Set `VITE_DOCUMENT_STORAGE=r2` in the frontend environment and rebuild or redeploy. This switches new uploads from the doctor's completed visit, Reception and the lab to R2. The browser selects the correct provider for each download, including old Supabase Storage records. Postgres retains document metadata, verification, version history and associated patient or order. The Edge Function issues a 120-second signed read URL after checking those rules.

Test an OPD PDF from **Doctor workspace → Completed → View visit → Upload OPD PDF**, a Reception upload before and after verification, and a lab PDF before and after release. Verify that the owning patient can see the approved files and a second patient cannot. [R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/)

## 5. Copy existing PDFs

After the new frontend and Edge Function are deployed and verified, run the copy from a trusted terminal with Node.js 22 or newer.

```powershell
npm ci
Copy-Item supabase/.env.r2-migration.example supabase/.env.r2-migration.local
# Fill in the matching Supabase project and R2 bucket credentials.
node --env-file=supabase/.env.r2-migration.local scripts/migrate-private-pdfs.mjs
node --env-file=supabase/.env.r2-migration.local scripts/migrate-private-pdfs.mjs --apply
```

The first command that runs the script only counts eligible legacy PDFs. `--apply` copies PDFs from both private Supabase buckets, compares the destination's SHA-256 hash with the source and updates the metadata pointer only after verification. Original files stay in Supabase Storage. Failed copies keep their legacy pointers and can be retried. Review the completion counts and open a migrated OPD PDF and lab PDF as the owning patient.
