export async function onRequestPost(context) {
  try {
    const data = await context.request.json();
    const { nameAgency, email, engagementScope, projectTier, notes } = data || {};

    if (!email || !nameAgency) {
      return new Response(JSON.stringify({ error: "Missing required fields." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const apiKey = context.env.RESEND_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Email service not configured." }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const subject = `Project Brief: ${nameAgency} (${engagementScope || "General"} — ${projectTier || "Unspecified"})`;
    const text = [
      `Name / Agency: ${nameAgency}`,
      `Email: ${email}`,
      `Engagement Scope: ${engagementScope || "N/A"}`,
      `Project Tier: ${projectTier || "N/A"}`,
      "",
      "Notes:",
      notes || "(None provided)"
    ].join("\n");

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Mosaic Story Studio <hello@mosaicstorystudio.com>",
        to: ["hello@mosaicstorystudio.com"],
        reply_to: email,
        subject,
        text
      })
    });

    if (!resendRes.ok) {
      const errBody = await resendRes.text();
      return new Response(JSON.stringify({ error: "Failed to send email.", details: errBody }), {
        status: 502,
        headers: { "Content-Type": "application/json" }
      });
    }

    const result = await resendRes.json();
    return new Response(JSON.stringify({ ok: true, id: result.id }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Invalid request." }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
}
