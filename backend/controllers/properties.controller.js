const prisma = require("../config/prisma");
const { replaceUnits, syncProperty } = require("../utils/propertyUnits");
const { slugify, randomSuffix } = require("../utils/slugify");

const DEFAULT_PAGE_SIZE = 12;

async function listProperties(req, res) {
  const {
    neighborhood,
    priceMin,
    priceMax,
    bedrooms,
    amenities, // comma-separated, e.g. "wifi,parking"
    status,
    sort, // "newest" | "price_asc" | "price_desc"
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
  } = req.query;

  const where = {};

  // Public search only shows verified listings by default; pass
  // status=pending explicitly (e.g. from an owner's own dashboard) to see others.
  where.status = status || "verified";

  if (req.query.includeFull !== "true") where.availableUnits = { gt: 0 };
  if (neighborhood) {
    where.neighborhood = { in: neighborhood.split(",") };
  }
  if (priceMin || priceMax) {
    where.price = {};
    if (priceMin) where.price.gte = Number(priceMin);
    if (priceMax) where.price.lte = Number(priceMax);
  }
  if (bedrooms) {
    where.beds = { gte: Number(bedrooms) };
  }
  if (amenities) {
    where.amenities = { hasEvery: amenities.split(",") };
  }

  const orderBy =
    sort === "price_asc"
      ? { price: "asc" }
      : sort === "price_desc"
      ? { price: "desc" }
      : { createdAt: "desc" };

  const pageNum = Math.max(1, Number(page));
  const pageSize = Math.max(1, Math.min(50, Number(limit)));

  const [data, totalCount] = await Promise.all([
    prisma.property.findMany({
      where,
      orderBy,
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
    }),
    prisma.property.count({ where }),
  ]);

  res.json({
    data,
    page: pageNum,
    totalPages: Math.ceil(totalCount / pageSize) || 1,
    totalCount,
  });
}

async function getProperty(req, res) {
  const { id } = req.params;

  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, fullName: true, phone: true, avatarUrl: true } },
      units: { orderBy: { position: "asc" } },
    },
  });

  if (!property) {
    return res.status(404).json({ message: "Listing not found" });
  }

  res.json({ property });
}

async function createProperty(req, res) {
  const {
    title,
    propertyType,
    price,
    deposit,
    location,
    neighborhood,
    beds,
    baths,
    sqft,
    furnishing,
    description,
    amenities,
    tags,
    images,
    latitude,
    longitude,
  } = req.body;
  if (!title || !location || !neighborhood) {
    return res.status(400).json({ message: "title, location, and neighborhood are required" });
  }

  const units = Array.isArray(req.body.units) ? req.body.units : [];
  if (units.length === 0) {
    return res.status(400).json({ message: "Add at least one unit type" });
  }
  if (units.some((u) => !(Number(u.price) > 0))) {
    return res.status(400).json({ message: "Every unit needs a rent amount" });
  }

  let id = slugify(title);
  const existing = await prisma.property.findUnique({ where: { id } });
  if (existing) id = `${id}-${randomSuffix()}`;

  const property = await prisma.$transaction(async (tx) => {
    const created = await tx.property.create({
      data: {
        id,
        ownerId: req.user.id,
        title,
        propertyType: propertyType || "Apartment",
        price: 0,
        deposit: 0,
        location,
        neighborhood,
        description: description || "",
        amenities: amenities || [],
        tags: tags || [],
        images: images || [],
        latitude: latitude != null ? Number(latitude) : null,
        longitude: longitude != null ? Number(longitude) : null,
      },
    });
    await replaceUnits(tx, created.id, units);
    return tx.property.findUnique({ where: { id: created.id }, include: { units: true } });
  });

  res.status(201).json({ property });
}

async function updateProperty(req, res) {
  const { id } = req.params;

  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) return res.status(404).json({ message: "Listing not found" });
  if (property.ownerId !== req.user.id) {
    return res.status(403).json({ message: "You don't own this listing" });
  }

  // Owners can edit details, but NOT the status freely. Verification is
  // done by our team, never by the owner.
  const updatable = [
    "price", "deposit",
    "beds", "baths", "sqft", "furnishing",
  ];
  const data = {};
  for (const key of updatable) {
    if (req.body[key] !== undefined) data[key] = req.body[key];
  }

  // The only status changes an owner may make:
  // verified -> rented (home is taken), rented -> verified (home is free again)
  if (req.body.status !== undefined) {
    const next = req.body.status;
    const allowed =
      (property.status === "verified" && next === "rented") ||
      (property.status === "rented" && next === "verified");
    if (!allowed) {
      return res.status(400).json({
        message: "You can only mark a verified home as rented, or relist a rented one",
      });
    }
    data.status = next;
  }

    // Re-review rules
  const RECHECK_FIELDS = ["images", "location", "neighborhood", "latitude", "longitude"];
  const changedRecheckField = RECHECK_FIELDS.some(
    (key) => data[key] !== undefined && JSON.stringify(data[key]) !== JSON.stringify(property[key])
  );

  if (property.status === "rejected" && Object.keys(data).length > 0) {
    // Owner fixed a rejected home: back into the queue.
    data.status = "pending";
    data.rejectionReason = null;
  } else if (property.status === "verified" && changedRecheckField && data.status === undefined) {
    // New photos or a new location need a fresh inspection.
    data.status = "pending";
    data.verifiedDate = null;
  }

    const updated = await prisma.$transaction(async (tx) => {
    await tx.property.update({ where: { id }, data });
    if (Array.isArray(req.body.units) && req.body.units.length) {
      await replaceUnits(tx, id, req.body.units);
    }
    return tx.property.findUnique({ where: { id }, include: { units: { orderBy: { position: "asc" } } } });
  });
  res.json({ property: updated });
}

/** Quickly mark one unit vacant, reserved or taken. */
async function setUnitStatus(req, res) {
  const { id, unitId } = req.params;
  const { status } = req.body;

  if (!["vacant", "reserved", "occupied"].includes(status)) {
    return res.status(400).json({ message: "status must be vacant, reserved or occupied" });
  }

  const property = await prisma.property.findUnique({ where: { id }, select: { ownerId: true } });
  if (!property) return res.status(404).json({ message: "Listing not found" });
  if (property.ownerId !== req.user.id) {
    return res.status(403).json({ message: "You don't own this listing" });
  }

  const unit = await prisma.unit.findFirst({ where: { id: unitId, propertyId: id } });
  if (!unit) return res.status(404).json({ message: "Unit not found" });

  await prisma.unit.update({ where: { id: unitId }, data: { status } });
  await syncProperty(prisma, id);

  const updated = await prisma.property.findUnique({
    where: { id },
    include: { units: { orderBy: { position: "asc" } } },
  });
  res.json({ property: updated });
}

async function deleteProperty(req, res) {
  const { id } = req.params;

  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) return res.status(404).json({ message: "Listing not found" });
  if (property.ownerId !== req.user.id) {
    return res.status(403).json({ message: "You don't own this listing" });
  }

  await prisma.property.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listProperties, getProperty, createProperty, updateProperty, deleteProperty, setUnitStatus };