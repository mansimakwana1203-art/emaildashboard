import { supabase } from "./supabase";

export const recordActivity = async (
  action: 'sent_email' | 'user_added' | 'settings_change' | 'bulk_upload' | 'login' | 'logout',
  description: string,
  target: string = ""
) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Optional: Get IP address using a free service
    const ipRes = await fetch("https://api.ipify.org?format=json");
    const ipData = await ipRes.json();

    const { error } = await supabase.from("activity_logs").insert([
      {
        user_id: user.id,
        user_email: user.email,
        action,
        description,
        target,
        ip_address: ipData.ip || "Unknown",
      },
    ]);

    if (error) console.error("Activity Log Error:", error);
  } catch (err) {
    console.error("Failed to record activity:", err);
  }
};