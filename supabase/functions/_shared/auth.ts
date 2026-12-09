import { createClient } from 'npm:@supabase/supabase-js@2';
import { requireEnv } from './http.ts';

export async function authenticate(req: Request) {
  const authorization = req.headers.get('Authorization') ?? '';
  const token = /^Bearer (\S+)$/i.exec(authorization)?.[1];
  if (!token) return null;

  const asUser = createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });
  const { data, error } = await asUser.auth.getUser(token);
  if (error || !data.user || data.user.is_anonymous) return null;
  return { asUser, userId: data.user.id };
}

export function serverClient() {
  return createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });
}
