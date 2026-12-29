const RESEND_URL = "https://api.resend.com/emails";

const enabled = Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

/**
 * Sends the OTP by email through Resend. If Resend isn't set up, it just
 * logs to the terminal, so development still works.
 * Returns true if a real email went out.
 */
async function sendOtpEmail(to, code, minutes) {
  if (!enabled) {
    console.log(`[OTP email not set up] ${to} -> ${code}`);
    return false;
  }

  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to: [to],
      subject: `${code} is your Rental Hunt code`,
      text: `Your Rental Hunt code is ${code}. It expires in ${minutes} minutes. If you didn't ask for this, ignore this email.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px">
          <h2 style="color:#14532d;margin:0 0 6px">Rental Hunt</h2>
          <p style="color:#647084;margin:0 0 24px">Verified, scam-free rentals in Nairobi</p>
          <p style="color:#33404f">Here is your code:</p>
          <div style="font-size:34px;font-weight:700;letter-spacing:8px;color:#14532d;background:#e3f5e9;padding:16px;text-align:center;border-radius:10px">${code}</div>
          <p style="color:#647084;font-size:14px;margin-top:20px">It expires in ${minutes} minutes.</p>
          <p style="color:#647084;font-size:13px">If you didn't ask for this, you can ignore this email. Someone may have typed your address by mistake.</p>
        </div>`,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(`Email could not be sent: ${data.message || res.status}`);
  }

  return true;
}

module.exports = { sendOtpEmail, mailEnabled: enabled };