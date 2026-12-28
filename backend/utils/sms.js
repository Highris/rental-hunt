/**
 * Sends the OTP by SMS. No provider is set up yet, so it logs to the
 * terminal. When Africa's Talking is approved, fill in sendViaProvider
 * below and set SMS_API_KEY in .env. Nothing else needs to change.
 */
const enabled = Boolean(process.env.SMS_API_KEY && process.env.SMS_USERNAME);

async function sendOtpSms(to, code, minutes) {
  if (!enabled) {
    console.log(`[OTP SMS not set up] ${to} -> ${code}`);
    return false;
  }

  const body = new URLSearchParams({
    username: process.env.SMS_USERNAME,
    to,
    message: `${code} is your Rental Hunt code. It expires in ${minutes} minutes.`,
    ...(process.env.SMS_SENDER_ID ? { from: process.env.SMS_SENDER_ID } : {}),
  });

  const res = await fetch("https://api.africastalking.com/version1/messaging", {
    method: "POST",
    headers: {
      apiKey: process.env.SMS_API_KEY,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });

  if (!res.ok) {
    console.error("SMS failed:", res.status, await res.text().catch(() => ""));
    throw new Error("Couldn't send the SMS");
  }
  return true;
}

module.exports = { sendOtpSms, smsEnabled: enabled };