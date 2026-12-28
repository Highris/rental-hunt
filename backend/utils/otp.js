const crypto = require("crypto");

const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;

/** 6 digits, using proper randomness, not Math.random. */
function generateOtp() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Compares without leaking timing clues. */
function codesMatch(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = { generateOtp, codesMatch, OTP_TTL_MINUTES, MAX_ATTEMPTS };