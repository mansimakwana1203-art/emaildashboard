import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { supabase } from "./supabase";

/** * 1. Required for Shadcn UI components (Fixes the SyntaxError)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** * 2. Your custom role logic
 */
export async function getUserRole() {
  const { data: { user } } = await supabase.auth.getUser(); //
  if (!user) return null;

  const { data } = await supabase
    .from('profiles') // Ensure this table exists in your Supabase DB
    .select('role')
    .eq('id', user.id)
    .single();

  return data?.role || 'member'; // Defaults to member if not found
}