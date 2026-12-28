const prisma = require("../config/prisma");
const { displayName } = require("../utils/displayName");

const REVIEW_STATUSES = ["pending", "verified", "rejected"];

/** Homes for the review queue, plus a count for each tab. */
async function listForReview(req, res) {
  const status = REVIEW_STATUSES.includes(req.query.status) ? req.query.status : "pending";

  const [properties, grouped] = await Promise.all([
    prisma.property.findMany({
      where: { status },
      // Oldest pending first (fair queue). Newest reviewed first for the other tabs.
      orderBy:
        status === "pending"
          ? { createdAt: "asc" }
          : [{ reviewedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      include: { owner: { select: { id: true, fullName: true, phone: true, email: true } } },
      take: 100,
    }),
    prisma.property.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const counts = { pending: 0, verified: 0, rejected: 0 };
  for (const row of grouped) {
    if (row.status in counts) counts[row.status] = row._count._all;
  }

  res.json({
    counts,
    properties: properties.map((p) => ({
      id: p.id,
      title: p.title,
      propertyType: p.propertyType,
      location: p.location,
      neighborhood: p.neighborhood,
      price: p.price,
      deposit: p.deposit,
      beds: p.beds,
      baths: p.baths,
      sqft: p.sqft,
      furnishing: p.furnishing,
      description: p.description,
      amenities: p.amenities,
      images: p.images,
      latitude: p.latitude,
      longitude: p.longitude,
      status: p.status,
      createdAt: p.createdAt,
      verifiedDate: p.verifiedDate,
      reviewedAt: p.reviewedAt,
      rejectionReason: p.rejectionReason,
      owner: {
        name: displayName(p.owner, "Property Owner"),
        phone: p.owner.phone,
        email: p.owner.email,
      },
    })),
  });
}

async function verifyProperty(req, res) {
  const property = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!property) return res.status(404).json({ message: "Listing not found" });
  if (property.status === "verified") return res.status(400).json({ message: "Already verified" });
  if (property.status === "rented") return res.status(400).json({ message: "This home is marked as rented" });

  const now = new Date();
  const updated = await prisma.property.update({
    where: { id: property.id },
    data: {
      status: "verified",
      verifiedDate: now,
      reviewedAt: now,
      reviewedById: req.user.id,
      rejectionReason: null,
    },
  });

  res.json({ property: updated });
}

async function rejectProperty(req, res) {
  const reason = String(req.body.reason || "").trim();
  if (reason.length < 10) {
    return res.status(400).json({ message: "Give the owner a clear reason (at least 10 characters)" });
  }

  const property = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!property) return res.status(404).json({ message: "Listing not found" });
  if (property.status === "rented") return res.status(400).json({ message: "This home is marked as rented" });

  // Also works on verified homes, to take one down if a problem is found later.
  const updated = await prisma.property.update({
    where: { id: property.id },
    data: {
      status: "rejected",
      rejectionReason: reason,
      reviewedAt: new Date(),
      reviewedById: req.user.id,
      verifiedDate: null,
    },
  });

  res.json({ property: updated });
}

module.exports = { listForReview, verifyProperty, rejectProperty };