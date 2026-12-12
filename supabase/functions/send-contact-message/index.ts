import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ContactPayload {
  senderEmail: string;
  subject: string;
  message: string;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const payload = (await req.json()) as ContactPayload;
    if (!payload.senderEmail?.includes("@") || !payload.subject?.trim() || !payload.message?.trim()) {
      return new Response(JSON.stringify({ error: "Please complete all fields" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (payload.senderEmail.length > 200 || payload.subject.length > 200 || payload.message.length > 10000) {
      return new Response(JSON.stringify({ error: "Message is too long" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) throw new Error("Server storage unavailable");
    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { error: insertError } = await admin.from("contact_messages").insert({
      sender_email: payload.senderEmail.trim().toLowerCase(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
    });
    if (insertError) {
      console.error("contact message storage error:", insertError);
      return new Response(JSON.stringify({ error: "Could not save your message" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return new Response(JSON.stringify({ sent: false, stored: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "GovernNext Contact <onboarding@resend.dev>",
        to: ["team.governnext@gmail.com"],
        reply_to: payload.senderEmail.trim().toLowerCase(),
        subject: `[GovernNext contact] ${payload.subject.trim()}`,
        html: `<div style="font-family:Arial,sans-serif;color:#0f172a"><h2>${escapeHtml(payload.subject.trim())}</h2><p><strong>From:</strong> ${escapeHtml(payload.senderEmail.trim())}</p><p style="white-space:pre-wrap;line-height:1.6">${escapeHtml(payload.message.trim())}</p></div>`,
      }),
    });
    if (!response.ok) {
      console.error("contact email error:", await response.text());
      return new Response(JSON.stringify({ sent: false, stored: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ sent: true, stored: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("send-contact-message error:", error);
    return new Response(JSON.stringify({ error: "Could not send your message" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
