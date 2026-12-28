const prisma = require("../config/prisma");
const { displayName } = require("../utils/displayName");
/**
 * Lists this user's conversations, one row per (property, other person)
 * pair, most recently active first, each with an unread count.
 */
async function listThreads(req, res) {
  const userId = req.user.id;

  const messages = await prisma.message.findMany({
    where: { OR: [{ senderId: userId }, { recipientId: userId }] },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: {
      sender: { select: { id: true, fullName: true, avatarUrl: true, role: true } },
      recipient: { select: { id: true, fullName: true, avatarUrl: true,  role: true } },
      property: { select: { id: true, title: true } },
    },
  });

  const threads = new Map();

  for (const msg of messages) {
    const other = msg.senderId === userId ? msg.recipient : msg.sender;
    const key = `${msg.propertyId || "none"}::${other.id}`;

    if (!threads.has(key)) {
      threads.set(key, {
        id: key,
        otherUserId: other.id,
        otherUserName: displayName(other, other.role === "owner" ? "Property Owner" : "Tenant"),
        otherUserAvatar: other.avatarUrl,
        propertyId: msg.propertyId,
        propertyTitle: msg.property?.title || null,
        lastMessage: msg.body,
        lastMessageAt: msg.createdAt,
        unreadCount: 0,
      });
    }
    if (msg.recipientId === userId && !msg.readAt) {
      threads.get(key).unreadCount += 1;
    }
  }

  res.json({ threads: [...threads.values()] });
}

/**
 * Full message history for one conversation (a specific other person,
 * optionally scoped to one property). Marks incoming messages as read.
 */
async function getThread(req, res) {
  const userId = req.user.id;
  const { with: otherUserId, propertyId } = req.query;

  if (!otherUserId) {
    return res.status(400).json({ message: "?with=<userId> is required" });
  }

  const where = {
    OR: [
      { senderId: userId, recipientId: otherUserId },
      { senderId: otherUserId, recipientId: userId },
    ],
    ...(propertyId ? { propertyId } : {}),
  };

  const messages = await prisma.message.findMany({ where, orderBy: { createdAt: "asc" } });

  await prisma.message.updateMany({
    where: { senderId: otherUserId, recipientId: userId, readAt: null, ...(propertyId ? { propertyId } : {}) },
    data: { readAt: new Date() },
  });

  res.json({
    messages: messages.map((m) => ({
      id: m.id,
      author: m.senderId === userId ? "me" : "them",
      text: m.body,
      time: m.createdAt,
    })),
  });
}

async function sendMessage(req, res) {
  const { recipientId, propertyId, body } = req.body;

  if (!recipientId || !body) {
    return res.status(400).json({ message: "recipientId and body are required" });
  }

  const message = await prisma.message.create({
    data: {
      senderId: req.user.id,
      recipientId,
      propertyId: propertyId || null,
      body,
    },
  });

  res.status(201).json({
    message: { id: message.id, author: "me", text: message.body, time: message.createdAt },
  });
}

module.exports = { listThreads, getThread, sendMessage };