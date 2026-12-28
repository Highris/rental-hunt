const nodemailer = require("nodemailer");

const enabled = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

const transporter = enabled
  ? nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
    })
  : null;

/**
 * Sends the OTP by email. If Gmail isn't set up, it just logs to the
 * terminal, so development still works.
 * Returns true if a real email went out.
 */
async function sendOtpEmail(to, code, minutes) {
  if (!enabled) {
    console.log(`[OTP email not set up] ${to} -> ${code}`);
    return false;
  }

  const fromName = process.env.MAIL_FROM_NAME || "Rental Hunt";

  await transporter.sendMail({
    from: `"${fromName}" <${process.env.GMAIL_USER}>`,
    to,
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
  });

  return true;
}

module.exports = { sendOtpEmail, mailEnabled: enabled };