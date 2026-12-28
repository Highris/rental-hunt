const prisma = require("../config/prisma");
const { displayName } = require("../utils/displayName");
/** Every home this owner has listed, with inquiry and request counts. */
async function getOwnerListings(req, res) {
  const ownerId = req.user.id;

  const [properties, inquiryPairs] = await Promise.all([
    prisma.property.findMany({
      where: { ownerId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { bookings: { where: { status: "pending" } } } },
      },
    }),
    // One row per (home, tenant) pair, so 10 messages from one tenant count as 1 inquiry.
    prisma.message.findMany({
      where: { recipientId: ownerId, propertyId: { not: null } },
      select: { propertyId: true, senderId: true },
      distinct: ["propertyId", "senderId"],
    }),
  ]);

  const inquiriesByProperty = {};
  for (const { propertyId } of inquiryPairs) {
    inquiriesByProperty[propertyId] = (inquiriesByProperty[propertyId] || 0) + 1;
  }

  res.json({
    listings: properties.map((p) => ({
      id: p.id,
      title: p.title,
      location: p.location,
      price: p.price,
      status: p.status,
      verifiedDate: p.verifiedDate,
      rejectionReason: p.rejectionReason,
      createdAt: p.createdAt,
      image: p.images[0] || null,
      inquiries: inquiriesByProperty[p.id] || 0,
      pendingBookings: p._count.bookings,
    })),
  });
}

/** A mixed feed: new messages, viewing requests, and verified listings. */
async function getOwnerActivity(req, res) {
  const ownerId = req.user.id;

  const [messages, bookings, verified] = await Promise.all([
    prisma.message.findMany({
      where: { recipientId: ownerId },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        sender: { select: { id: true, fullName: true } },
        property: { select: { id: true, title: true } },
      },
    }),
    prisma.booking.findMany({
      where: { property: { ownerId } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        tenant: { select: { fullName: true } },
        property: { select: { title: true } },
      },
    }),
    prisma.property.findMany({
      where: { ownerId, verifiedDate: { not: null } },
      orderBy: { verifiedDate: "desc" },
      take: 10,
      select: { id: true, title: true, verifiedDate: true },
    }),
  ]);

  // Keep only the latest message per conversation, so one chatty tenant
  // doesn't fill the whole feed.
  const seenThreads = new Set();
  const latestMessages = messages.filter((m) => {
    const key = `${m.senderId}::${m.propertyId || "none"}`;
    if (seenThreads.has(key)) return false;
    seenThreads.add(key);
    return true;
  });

  const items = [
    ...latestMessages.map((m) => ({
      id: `msg-${m.id}`,
      kind: "inquiry",
      actor: displayName(m.sender, "A tenant"),
      action: m.property ? "sent a message about" : "sent you a message",
      target: m.property?.title || null,
      quote: m.body,
      time: m.createdAt,
      thread: {
        otherUserId: m.sender.id,
        otherUserName: displayName(m.sender, "Tenant"),
        propertyId: m.propertyId,
        propertyTitle: m.property?.title || null,
      },
    })),
    ...bookings.map((b) => ({
      id: `booking-${b.id}`,
      kind: "booking",
      actor: displayName(b.tenant, "A tenant"),
      action: "requested a viewing of",
      target: b.property.title,
      suffix: b.viewingDate
        ? `for ${new Date(b.viewingDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
        : "",
      time: b.createdAt,
    })),
    ...verified.map((p) => ({
      id: `verified-${p.id}`,
      kind: "verified",
      action: "Your listing",
      target: p.title,
      suffix: "has been verified",
      time: p.verifiedDate,
    })),
  ];

  items.sort((a, b) => new Date(b.time) - new Date(a.time));
  res.json({ activity: items.slice(0, 8) });
}

module.exports = { getOwnerListings, getOwnerActivity };