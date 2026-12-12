import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface TicketWithEvent {
  id: string;
  reference: string;
  name: string;
  email: string;
  quantity: number;
  reminder_sent_at: string | null;
  events: {
    title: string;
    event_date: string;
    location: string;
  } | null;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!supabaseUrl || !serviceRoleKey || !apiKey) {
      return new Response(JSON.stringify({ sent: 0, reason: "reminder service unavailable" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const start = new Date(Date.now() + 23 * 60 * 60 * 1000).toISOString();
    const end = new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString();
    const { data, error } = await admin
      .from("tickets")
      .select("id, reference, name, email, quantity, reminder_sent_at, events!inner(title, event_date, location)")
      .is("reminder_sent_at", null)
      .gte("events.event_date", start)
      .lte("events.event_date", end)
      .limit(100);
    if (error) throw error;

    let sent = 0;
    for (const ticket of (data ?? []) as TicketWithEvent[]) {
      if (!ticket.events) continue;
      const eventDate = new Date(ticket.events.event_date).toLocaleString("en-NG", { weekday: "long", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "GovernNext Events <tickets@resend.dev>",
          to: [ticket.email],
          subject: `Tomorrow: ${ticket.events.title}`,
          html: `<div style="font-family:Arial,sans-serif;color:#0f172a"><h2>Your event is tomorrow</h2><p>Hello ${escapeHtml(ticket.name)},</p><p>This is a reminder for <strong>${escapeHtml(ticket.events.title)}</strong>.</p><p><strong>When:</strong> ${escapeHtml(eventDate)}<br><strong>Where:</strong> ${escapeHtml(ticket.events.location)}<br><strong>Ticket:</strong> ${escapeHtml(ticket.reference)}</p><p>Please keep your ticket reference ready at the venue.</p></div>`,
        }),
      });
      if (response.ok) {
        await admin.from("tickets").update({ reminder_sent_at: new Date().toISOString() }).eq("id", ticket.id);
        sent += 1;
      } else {
        console.error("reminder email error:", await response.text());
      }
    }

    return new Response(JSON.stringify({ sent }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("send-event-reminders error:", error);
    return new Response(JSON.stringify({ error: "Could not send reminders" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
