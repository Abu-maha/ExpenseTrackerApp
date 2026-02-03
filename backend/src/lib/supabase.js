const { createClient } = require("@supabase/supabase-js");

/**
 * Get Supabase client configured with environment variables
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
function getSupabase() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables");
  }

  return createClient(supabaseUrl, supabaseAnonKey);
}

module.exports = { getSupabase };
