import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.https://bvrnmkurnvlwasxflatr.supabase.co/rest/v1/ || "";
const supabaseAnonKey = process.env.sb_publishable_a8YxlnyGQPVSgGXHhwOuhA_fvs7I1oz || "";

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes("your-project-id");

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
