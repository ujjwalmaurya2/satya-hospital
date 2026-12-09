import { FunctionsHttpError, type SupabaseClient } from '@supabase/supabase-js';

type Bucket = 'medical-records' | 'lab-reports';

export const useR2Documents = import.meta.env.VITE_DOCUMENT_STORAGE === 'r2';

export async function uploadR2Document(client: SupabaseClient, bucket: Bucket, file: Blob, metadata: Record<string, unknown>) {
  const body = new FormData();
  body.set('file', file);
  body.set('metadata', JSON.stringify(metadata));
  const { error } = await client.functions.invoke(`private-documents?bucket=${bucket}`, { body });
  if (!error) return;

  const details = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null;
  throw new Error(details?.error || 'Could not save this document. Please try again.');
}

export async function openPrivateDocument(client: SupabaseClient, bucket: Bucket, key: string) {
  // Open synchronously so mobile browsers allow the new tab while we sign the URL.
  const tab = window.open('about:blank', '_blank');
  if (!tab) throw new Error('Allow pop-ups to open this document.');
  tab.opener = null;
  const referrer = tab.document.createElement('meta');
  referrer.name = 'referrer';
  referrer.content = 'no-referrer';
  tab.document.head.append(referrer);
  try {
    let url: string | undefined;
    if (key.split('/')[2] === 'r2') {
      const { data } = await client.functions.invoke<{ url: string }>('private-documents', { body: { bucket, key } });
      url = data?.url;
    } else {
      const { data } = await client.storage.from(bucket).createSignedUrl(key, 120);
      url = data?.signedUrl;
    }
    if (!url) throw new Error('This document isn’t available to your account.');
    tab.location.replace(url);
  } catch (error) {
    tab.close();
    throw error;
  }
}
