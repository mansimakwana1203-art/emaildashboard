import { supabase } from "./supabase";

export const recordActivity = async (
  action: "sent_email" | "user_added" | "settings_change" | "bulk_upload" | "login" | "logout",
  description: string,
  target: string = ""
) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // 🔎 Check if user is in admins table
    const { data: admin } = await supabase
      .from("admins")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (!admin) {
      // Skip logging if not admin
      return;
    }

    // Optional: Get IP address
    let ipAddress = "Unknown";
    try {
      const ipRes = await fetch("https://api.ipify.org?format=json");
      const ipData = await ipRes.json();
      ipAddress = ipData.ip || "Unknown";
    } catch {
      // Ignore IP errors
    }

    const { error } = await supabase.from("activity_logs").insert([
      {
        user_id: user.id,
        user_email: user.email,
        action,
        description,
        target,
        ip_address: ipAddress,
      },
    ]);

    if (error) console.error("Activity Log Error:", error);
  } catch (err) {
    console.error("Failed to record activity:", err);
  }
};
