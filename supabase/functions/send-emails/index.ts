/// <reference lib="deno.ns" />

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// Fix: Use the npm: prefix for the Resend SDK
import { Resend } from "npm:resend@2.0.0";

/* ------------------ CORS ------------------ */
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};

/* ------------------ Server ------------------ */
serve(async (req: Request) => {
  // Handle CORS Preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    // Safety Check: Ensure keys exist
    if (!supabaseUrl || !supabaseServiceKey || !resendApiKey) {
      throw new Error("Missing environment variables (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or RESEND_API_KEY)");
    }

    /* 🔐 Supabase admin client */
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    /* 📧 Resend client */
    const resend = new Resend(resendApiKey);

    const { campaignId } = await req.json();
    if (!campaignId) {
      return new Response(
        JSON.stringify({ error: "campaignId required" }),
        { status: 400, headers: corsHeaders }
      );
    }

    /* 📥 Fetch recipients */
    const { data: recipients, error: fetchError } = await supabase
      .from("email_recipients")
      .select("*")
      .eq("campaign_id", campaignId);

    if (fetchError) throw fetchError;

    if (!recipients || recipients.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No recipients found" }),
        { headers: corsHeaders }
      );
    }

    // Process Emails
    for (const r of recipients) {
      try {
        /* ✉️ SEND REAL EMAIL */
        const { error: sendError } = await resend.emails.send({
          from: "onboarding@resend.dev", // MUST be this for free accounts
          to: r.email,
          subject: r.subject,
          html: r.body,
        });

        if (sendError) throw sendError;

       /* 🟢 LOG SUCCESS */
await supabase.from("email_logs").insert({
  campaign_id: campaignId,
  recipient_email: r.email,
  sender_name: "Admin", // This matches your new column!
  subject: r.subject,
  body: r.body,        // This matches your new column!
  status: "sent",
});

      } catch (err) {
        console.error(`Failed to send to ${r.email}:`, err);
        /* 🔴 LOG FAILURE */
        await supabase.from("email_logs").insert({
          campaign_id: campaignId,
          recipient_email: r.email,
          subject: r.subject,
          body: r.body,
          status: "failed",
          error: String(err),
        });
      }
    }

    return new Response(
      JSON.stringify({ success: true, count: recipients.length }),
      { headers: corsHeaders }
    );

  } catch (err) {
    console.error("Global error:", err);
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: corsHeaders }
    );
  }
});