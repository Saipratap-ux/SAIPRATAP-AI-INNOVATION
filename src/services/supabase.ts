// Optional Supabase integration layer.
// When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are provided, external Supabase REST
// endpoints can be used alongside the built-in Express backend.

export const supabaseConfig = {
  url: (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '',
  anonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '',
};

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseConfig.url && supabaseConfig.anonKey);
}
