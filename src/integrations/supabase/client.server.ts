// Server-only Supabase client. Uses the service role key when available so the
// server function can update sync columns on intake_submissions (RLS bypass),
// otherwise falls back to the anon key (inserts still work; updates won't).
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? "";
// Prefer the new sb_secret_ key (INTAKE_SUPABASE_SERVICE_SECRET_KEY) — the
// legacy INTAKE_SUPABASE_SERVICE_KEY JWT stopped being honored as a
// privileged/RLS-bypassing role once this project's legacy API keys were
// disabled, which silently downgraded every direct client insert/update here
// to an RLS-constrained role (same root cause documented against the PMS
// edge functions, but this file is the one the real intake form actually
// goes through via submitIntake -> upsertClient).
const SERVICE_KEY =
  process.env.INTAKE_SUPABASE_SERVICE_SECRET_KEY ??
  process.env.INTAKE_SUPABASE_SERVICE_KEY ??
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  process.env.SUPABASE_ANON_KEY ??
  process.env.VITE_SUPABASE_ANON_KEY ??
  "";

export const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
