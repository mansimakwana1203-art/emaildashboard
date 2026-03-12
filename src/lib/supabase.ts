// supabase.ts
import { createClient } from "@supabase/supabase-js";

// ✅ Use import.meta.env for Vite projects
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Debugging check: log values to confirm they’re loaded
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("❌ Supabase environment variables are missing!");
  console.log("Supabase URL:", supabaseUrl);
  console.log("Supabase Key:", supabaseAnonKey ? "Loaded" : "Missing");
} else {
  console.log("✅ Supabase environment variables loaded correctly");
}

// Export a single Supabase client instance
export const supabase = createClient(supabaseUrl!, supabaseAnonKey!);
