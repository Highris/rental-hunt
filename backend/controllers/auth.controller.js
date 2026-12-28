const prisma = require("../config/prisma");
const { generateOtp, codesMatch, OTP_TTL_MINUTES, MAX_ATTEMPTS } = require("../utils/otp");
const { signToken } = require("../utils/jwt");
const { normalizeIdentifier } = require("../utils/normalizeIdentifier");
const { sendOtpEmail } = require("../utils/mailer");
const { sendOtpSms } = require("../utils/sms");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE_PATTERN = /^\+\d{9,15}$/;

async function requestOtp(req, res) {
  const { method, role } = req.body;
  let { identifier } = req.body;

  if (!identifier || !method) {
    return res.status(400).json({ message: "identifier and method are required" });
  }
  if (!["phone", "email"].includes(method)) {
    return res.status(400).json({ message: "method must be 'phone' or 'email'" });
  }

  identifier = normalizeIdentifier(identifier, method);

  if (method === "email" && !EMAIL_PATTERN.test(identifier)) {
    return res.status(400).json({ message: "That doesn't look like a valid email address" });
  }
  if (method === "phone" && !PHONE_PATTERN.test(identifier)) {
    return res.status(400).json({ message: "That doesn't look like a valid phone number" });
  }

  // Never let the browser pick "admin". Also, an existing account keeps
  // its own role, so nobody can change role by logging in again.
  const existing = await prisma.user.findFirst({
    where: method === "email" ? { email: identifier } : { phone: identifier },
    select: { role: true },
  });
  const requestedRole = existing ? existing.role : role === "owner" ? "owner" : "tenant";

  // Old codes stop working the moment a new one is asked for.
  await prisma.otpCode.updateMany({
    where: { identifier, consumed: false },
    data: { consumed: true },
  });

  const code = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.otpCode.create({
    data: { identifier, method, role: requestedRole, code, expiresAt },
  });

  let delivered = false;
  try {
    delivered =
      method === "email"
        ? await sendOtpEmail(identifier, code, OTP_TTL_MINUTES)
        : await sendOtpSms(identifier, code, OTP_TTL_MINUTES);
  } catch (err) {
    console.error("Couldn't send the code:", err.message);
    return res.status(502).json({ message: "We couldn't send your code. Please try again in a moment." });
  }

  if (!delivered) console.log(`[OTP] ${identifier} -> ${code}`);

  res.json({
    message: delivered
      ? method === "email"
        ? "Check your email for the code."
        : "Check your phone for the code."
      : "Code created. Check the server terminal.",
    delivered,
    // Only while developing, never in production.
    ...(process.env.NODE_ENV === "development" && !delivered && { devCode: code }),
  });
}

async function verifyOtp(req, res) {
  const { code } = req.body;
  let { identifier } = req.body;

  if (!identifier || !code) {
    return res.status(400).json({ message: "identifier and code are required" });
  }

  const phoneCandidate = normalizeIdentifier(identifier, "phone");
  const emailCandidate = identifier.includes("@") ? normalizeIdentifier(identifier, "email") : null;

  const otpRecord = await prisma.otpCode.findFirst({
    where: {
      identifier: emailCandidate ? { in: [phoneCandidate, emailCandidate] } : phoneCandidate,
      consumed: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  // Same message either way, so nobody can work out which addresses exist.
  const badCode = () => res.status(400).json({ message: "That code is wrong or has expired." });

  if (!otpRecord) return badCode();

  if (otpRecord.attempts >= MAX_ATTEMPTS) {
    await prisma.otpCode.update({ where: { id: otpRecord.id }, data: { consumed: true } });
    return res.status(429).json({ message: "Too many wrong tries. Please ask for a new code." });
  }

  if (!codesMatch(otpRecord.code, String(code))) {
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { attempts: { increment: 1 } },
    });
    return badCode();
  }

  await prisma.otpCode.update({ where: { id: otpRecord.id }, data: { consumed: true } });

  identifier = otpRecord.identifier;
  const isEmail = otpRecord.method === "email";

  let user = await prisma.user.findFirst({
    where: isEmail ? { email: identifier } : { phone: identifier },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        fullName: "",
        email: isEmail ? identifier : null,
        phone: isEmail ? null : identifier,
        role: otpRecord.role,
      },
    });
  }

  const token = signToken({ sub: user.id, role: user.role, tv: user.tokenVersion });

  res.json({
    token,
    user: {
      id: user.id,
      name: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
  });
}


async function getMe(req, res) {
  const u = req.user;
  res.json({
    user: { id: u.id, name: u.fullName, email: u.email, phone: u.phone, role: u.role, avatarUrl: u.avatarUrl },
  });
}

async function updateMe(req, res) {
    const { name: newName, avatarUrl } = req.body;
    const data = {};

if (newName !== undefined) {
  const name = String(newName).trim();
    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: "Name must be 2 to 60 characters" });
    }
    data.fullName = name;
  }

  if (avatarUrl !== undefined) {
    if (avatarUrl === null || avatarUrl === "") {
      data.avatarUrl = null;
    } else {
      // Only allow photos uploaded to our own server, not any random link.
      const base = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get("host")}`;
      if (!String(avatarUrl).startsWith(`${base}/uploads/`)) {
        return res.status(400).json({ message: "Please upload the photo first, then save" });
      }
      data.avatarUrl = avatarUrl;
    }
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ message: "Nothing to update" });
  }

  const user = await prisma.user.update({ where: { id: req.user.id }, data });

  res.json({
    user: {
      id: user.id,
      name: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
  });
}

//Cancels every token this user has. Use after a suspected break-in.
async function logoutEverywhere(req, res) {
  await prisma.user.update({
    where: { id: req.user.id },
    data: { tokenVersion: { increment: 1 } },
  });
  res.json({ message: "Signed out on all devices." });
}
module.exports = { requestOtp, verifyOtp, getMe, updateMe, logoutEverywhere };