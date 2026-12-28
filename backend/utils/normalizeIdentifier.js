/**
 * Normalizes a phone number to a consistent E.164-style format assuming
 * Kenya (+254) when no country code is present. This makes "733998877",
 * "0733998877", "254733998877", and "+254733998877" all resolve to the
 * exact same identifier, so they can never become separate accounts.
 */
function normalizePhone(raw) {
  const digitsOnly = raw.replace(/[^\d]/g, "");

  // 0733998877 -> 733998877
  if (digitsOnly.startsWith("0")) {
    return `+254${digitsOnly.slice(1)}`;
  }
  // 254733998877 -> already has country code
  if (digitsOnly.startsWith("254")) {
    return `+${digitsOnly}`;
  }
  // 733998877 -> bare local number, no leading 0
  if (digitsOnly.length === 9) {
    return `+254${digitsOnly}`;
  }
  // Already had a + and a full international number, or an unrecognized
  // shape — fall back to prefixing + if it's missing.
  return raw.startsWith("+") ? raw : `+${digitsOnly}`;
}

function normalizeEmail(raw) {
  return raw.trim().toLowerCase();
}

/**
 * Single entry point — call this on every identifier before it touches
 * the database, on both request-otp and verify-otp, so lookups always
 * match regardless of how the user typed it.
 */
function normalizeIdentifier(identifier, method) {
  return method === "email" ? normalizeEmail(identifier) : normalizePhone(identifier);
}

module.exports = { normalizeIdentifier, normalizePhone, normalizeEmail };