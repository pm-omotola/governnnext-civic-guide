import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function escapeCsv(value: string | number | null): string {
  const s = value === null || value === undefined ? "" : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const userToken = authHeader.replace("Bearer ", "").trim();
    if (!userToken) {
      return new Response(JSON.stringify({ error: "Sign in required" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { eventId } = await req.json() as { eventId?: string };
    if (!eventId) {
      return new Response(JSON.stringify({ error: "Missing eventId" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Resolve the caller's identity from their access token.
    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData, error: userError } = await userClient.auth.getUser(userToken);
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: "Sign in required" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const userId = userData.user.id;

    // service_role read (bypasses RLS); ownership is enforced below.
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: event, error: eventError } = await admin
      .from("events")
      .select("id, title, user_id, organizer_email")
      .eq("id", eventId)
      .maybeSingle();

    if (eventError || !event) {
      return new Response(JSON.stringify({ error: "Event not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (event.user_id !== userId) {
      return new Response(JSON.stringify({ error: "Only the event organizer can request this list" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: tickets, error: ticketsError } = await admin
      .from("tickets")
      .select("reference, name, email, phone, quantity, created_at")
      .eq("event_id", eventId)
      .order("created_at", { ascending: true });

    if (ticketsError) {
      console.error("tickets query error:", ticketsError);
      return new Response(JSON.stringify({ error: "Could not load attendee list" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const rows = tickets ?? [];
    if (rows.length === 0) {
      return new Response(JSON.stringify({ sent: false, reason: "no bookings yet" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const header = "Reference,Name,Email,Phone,Tickets,Booked At";
    const csv = [header, ...rows.map((r) => [escapeCsv(r.reference), escapeCsv(r.name), escapeCsv(r.email), escapeCsv(r.phone), r.quantity, escapeCsv(r.created_at)].join(","))].join("\n");

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ sent: false, reason: "email provider unavailable" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const b64 = btoa(csv);
    const subject = `Attendee list: ${event.title} (${rows.length} booking${rows.length === 1 ? "" : "s"})`;
    const totalTickets = rows.reduce((sum, r) => sum + (r.quantity ?? 0), 0);
    const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#0f172a"><h2>Attendee list — ${escapeHtml(event.title)}</h2><p>${rows.length} booking${rows.length === 1 ? "" : "s"} (${totalTickets} ticket${totalTickets === 1 ? "" : "s"}) so far. The full spreadsheet (CSV) is attached — open it in Excel or Google Sheets.</p><p>This is an automated export from GovernNext.</p></body></html>`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "GovernNext Events <tickets@resend.dev>",
        to: [event.organizer_email],
        subject,
        html,
        attachments: [{ filename: `attendees-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.csv`, content: b64 }],
      }),
    });
    if (!response.ok) {
      console.error("Resend delivery error:", await response.text());
      return new Response(JSON.stringify({ sent: false, reason: "email provider rejected request" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ sent: true, bookings: rows.length }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("send-attendee-list error:", error);
    return new Response(JSON.stringify({ error: "Could not send attendee list" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
