import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib@1.17.1";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface TicketPayload {
  reference: string;
  eventTitle: string;
  eventDescription: string;
  eventDate: string;
  endDate?: string | null;
  location: string;
  isOnline: boolean;
  flyerUrl?: string | null;
  calendarUrl: string;
  organizerName: string;
  organizerEmail: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
}

function formatNigeriaDate(iso: string): string {
  return new Date(iso).toLocaleString("en-NG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}

function wrapText(text: string, maxLength: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > maxLength && line) {
      lines.push(line);
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function buildPdf(p: TicketPayload): Promise<string> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.02, 0.18, 0.35);
  const green = rgb(0.28, 0.7, 0.08);
  let y = 780;

  page.drawRectangle({ x: 0, y: 750, width: 595, height: 92, color: navy });
  page.drawText("GovernNext", { x: 42, y: 795, size: 24, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Free Event Ticket", { x: 42, y: 770, size: 12, font, color: rgb(0.8, 0.9, 0.95) });
  y = 710;

  page.drawText("EVENT DETAILS", { x: 42, y, size: 10, font: bold, color: green });
  y -= 28;
  page.drawText(p.eventTitle.slice(0, 90), { x: 42, y, size: 19, font: bold, color: navy });
  y -= 30;
  for (const line of wrapText(p.eventDescription || "Join this free event and take part in the conversation.", 82).slice(0, 4)) {
    page.drawText(line, { x: 42, y, size: 10, font, color: rgb(0.25, 0.3, 0.35) });
    y -= 15;
  }
  y -= 15;
  page.drawText(`Date: ${formatNigeriaDate(p.eventDate)}`, { x: 42, y, size: 11, font: bold, color: navy });
  y -= 20;
  page.drawText(`Location: ${p.location}`, { x: 42, y, size: 11, font, color: navy });
  y -= 42;

  page.drawRectangle({ x: 42, y: y - 95, width: 511, height: 120, borderColor: green, borderWidth: 2, color: rgb(0.96, 0.98, 0.96) });
  page.drawText("TICKET REFERENCE", { x: 64, y: y - 6, size: 9, font: bold, color: rgb(0.35, 0.42, 0.45) });
  page.drawText(p.reference, { x: 64, y: y - 42, size: 28, font: bold, color: navy });
  page.drawText(`${p.name}  •  ${p.quantity} ticket${p.quantity > 1 ? "s" : ""}`, { x: 64, y: y - 73, size: 11, font, color: navy });
  y -= 155;

  page.drawText("Add this event to your calendar using the Google Calendar link in your email.", { x: 42, y, size: 10, font, color: rgb(0.3, 0.35, 0.4) });
  y -= 24;
  page.drawText("This ticket is free. GovernNext will never ask you to pay to reserve it.", { x: 42, y, size: 10, font, color: rgb(0.3, 0.35, 0.4) });
  y -= 42;
  page.drawText("Powering active citizens’ engagement", { x: 42, y, size: 10, font: bold, color: navy });

  const bytes = await pdf.save();
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function attendeeHtml(p: TicketPayload): string {
  return `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif"><div style="max-width:560px;margin:24px auto;background:#fff;border-radius:16px;overflow:hidden"><div style="background:#063b2c;padding:28px;color:#fff"><div style="font-size:24px;font-weight:700">Govern<span style="color:#8ad21b">Next</span></div><h1 style="font-size:21px;margin:18px 0 0">Your free ticket is confirmed</h1></div><div style="padding:28px"><p>Hello ${escapeHtml(p.name)},</p><p style="color:#475569;line-height:1.6">Your reservation for <strong>${escapeHtml(p.eventTitle)}</strong> is confirmed. Your ticket PDF is attached.</p><div style="background:#f8fafc;border:2px dashed #8ad21b;border-radius:12px;padding:20px;text-align:center;margin:24px 0"><div style="font-size:11px;color:#64748b;letter-spacing:1px">TICKET REFERENCE</div><div style="font-size:28px;font-weight:700;color:#063b2c;letter-spacing:2px;margin:8px 0">${escapeHtml(p.reference)}</div><div style="font-size:13px;color:#475569">${p.quantity} ticket${p.quantity > 1 ? "s" : ""}</div></div><p style="color:#334155"><strong>When:</strong> ${escapeHtml(formatNigeriaDate(p.eventDate))}<br><strong>Where:</strong> ${escapeHtml(p.location)}</p><p><a href="${p.calendarUrl}" style="display:inline-block;background:#063b2c;color:#fff;padding:12px 16px;border-radius:8px;text-decoration:none">Add to Google Calendar</a></p><p style="font-size:12px;color:#94a3b8;line-height:1.6">Keep this email and show the reference at the venue. No payment is required.</p></div></div></body></html>`;
}

function organizerHtml(p: TicketPayload): string {
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#0f172a"><h2>New reservation for ${escapeHtml(p.eventTitle)}</h2><p>${escapeHtml(p.name)} reserved <strong>${p.quantity}</strong> ticket${p.quantity > 1 ? "s" : ""}.</p><p><strong>Email:</strong> ${escapeHtml(p.email)}<br><strong>Phone:</strong> ${escapeHtml(p.phone)}<br><strong>Reference:</strong> ${escapeHtml(p.reference)}</p><p>This is an automated notice from GovernNext.</p></body></html>`;
}

async function sendEmail(apiKey: string, to: string[], subject: string, html: string, attachment: string, filename: string): Promise<boolean> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "GovernNext Events <tickets@resend.dev>",
      to,
      subject,
      html,
      attachments: [{ filename, content: attachment }],
    }),
  });
  if (!response.ok) {
    console.error("Resend delivery error:", await response.text());
    return false;
  }
  return true;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const payload = (await req.json()) as TicketPayload;
    if (!payload.reference || !payload.eventTitle || !payload.eventDate || !payload.name || !payload.email || !payload.phone || !payload.organizerEmail || !payload.calendarUrl) {
      return new Response(JSON.stringify({ error: "Missing required booking fields" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return new Response(JSON.stringify({ sent: false, reason: "email provider unavailable" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Anti-abuse: only send for bookings that actually exist in the database,
    // and make sure the emailed details match the stored row.
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: ticket, error: ticketError } = await admin
      .from("tickets")
      .select("id, name, email, phone, quantity, events(title, event_date, location, organizer_name, organizer_email)")
      .eq("reference", payload.reference)
      .maybeSingle();
    if (ticketError || !ticket || !ticket.events) {
      return new Response(JSON.stringify({ error: "Booking not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const ev = ticket.events as { title: string; event_date: string; location: string; organizer_name: string; organizer_email: string };
    payload.eventTitle = ev.title;
    payload.eventDate = ev.event_date;
    payload.location = ev.location;
    payload.organizerName = ev.organizer_name;
    payload.organizerEmail = ev.organizer_email;
    payload.name = ticket.name;
    payload.email = ticket.email;
    payload.phone = ticket.phone;
    payload.quantity = ticket.quantity;

    const pdf = await buildPdf(payload);
    const attendeeSent = await sendEmail(apiKey, [payload.email], `Your GovernNext ticket: ${payload.eventTitle}`, attendeeHtml(payload), pdf, `governext-ticket-${payload.reference}.pdf`);
    const organizerSent = await sendEmail(apiKey, [payload.organizerEmail], `New reservation: ${payload.eventTitle}`, organizerHtml(payload), pdf, `reservation-${payload.reference}.pdf`);

    return new Response(JSON.stringify({ sent: attendeeSent, organizerNotified: organizerSent }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("ticket-confirmation error:", error);
    return new Response(JSON.stringify({ error: "Could not prepare ticket email" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
