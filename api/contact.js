// Contact form mail sender.
// On Vercel this file is a serverless function at /api/contact.
// Locally, tools/dev-server.mjs serves it at the same path.
// Settings come from environment variables (see .env.example):
//   CONTACT_TO_EMAIL, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
import nodemailer from "nodemailer";

const esc = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// simple repeat limit: 5 messages per IP per 10 minutes (per server instance)
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export default async function handler(req, res) {
  // a browser without JavaScript posts the form directly; answer it with a redirect
  const wantsJson = (req.headers["content-type"] || "").includes("application/json");
  const reply = (status, ok, error) => {
    if (wantsJson) return res.status(status).json(error ? { ok, error } : { ok });
    res.statusCode = 303;
    res.setHeader("Location", `/contact-us.html?${ok ? "sent=1" : "error=" + error}#contact-form`);
    return res.end();
  };

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const get = (k, max) => String(body[k] ?? "").trim().slice(0, max);
  const name = get("name", 120);
  const email = get("email", 160);
  const phone = get("phone", 40);
  const company = get("company", 160);
  const message = get("message", 5000);
  const website = get("website", 200); // honeypot: hidden from people, bots fill it

  if (website) return reply(200, true);

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(422, false, "invalid");
  }

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return reply(429, false, "rate_limited");

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO_EMAIL } = process.env;
  if (!SMTP_USER || !SMTP_PASS || !CONTACT_TO_EMAIL) {
    console.error("[contact] SMTP_USER / SMTP_PASS / CONTACT_TO_EMAIL are not set");
    return reply(500, false, "not_configured");
  }

  const port = Number(SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const rows = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "-"],
    ["Company", company || "-"],
  ];

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:640px;color:#163049">
    <div style="background:#163049;color:#e6f0f8;padding:16px 24px">Mag Consultant: new website enquiry</div>
    <table style="width:100%;border-collapse:collapse;border:1px solid #bcd4e8">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:10px 16px;background:#dcebf7;width:140px;border-bottom:1px solid #bcd4e8">${k}</td><td style="padding:10px 16px;border-bottom:1px solid #bcd4e8">${esc(v)}</td></tr>`,
        )
        .join("")}
      <tr><td colspan="2" style="padding:16px;white-space:pre-wrap;line-height:1.6">${esc(message)}</td></tr>
    </table>
    <p style="font-size:12px;color:#4d6780">Sent from the contact form on the Mag Consultant website.</p>
  </div>`;

  try {
    await transporter.sendMail({
      from: `"Mag Consultant Website" <${SMTP_USER}>`,
      to: CONTACT_TO_EMAIL,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`, // Reply goes straight to the sender
      subject: `[Website] ${name}${company ? ` (${company})` : ""}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${message}`,
      html,
    });
    return reply(200, true);
  } catch (err) {
    console.error("[contact] send failed:", err.message);
    return reply(502, false, "send_failed");
  }
}
