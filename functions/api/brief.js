export async function onRequestPost(context) {
  try {
    const apiKey = (context.env.RESEND_API_KEY || "").trim();
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing RESEND_API_KEY" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const data = await context.request.json();
    const { nameAgency, email, engagementScope, projectTier, notes } = data || {};

    if (!email || !nameAgency) {
      return new Response(JSON.stringify({ error: "Name and email are required." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const subject = `Project Brief: ${nameAgency} (${engagementScope || "General"} - ${projectTier || "Unspecified"})`;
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
        "Content-Type": "application/json",
        "User-Agent": "MosaicStoryStudio/1.0"
      },
      body: JSON.stringify({
        from: "Mosaic Story Studio <hello@mosaicstorystudio.com>",
        to: ["hello@mosaicstorystudio.com"],
        reply_to: email,
        subject,
        text
      })
    });

    const resText = await resendRes.text();
    if (!resendRes.ok) {
      console.error("Resend API error:", resendRes.status, resText);
      return new Response(resText, {
        status: 502,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(resText, {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("Brief function exception:", err);
    return new Response(JSON.stringify({ error: err?.message || String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
