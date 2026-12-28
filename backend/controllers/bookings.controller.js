const prisma = require("../config/prisma");
const { displayName } = require("../utils/displayName");

/**
 * Bookings for the logged-in user.
 * - Tenants see the viewings they requested.
 * - Owners see requests made on their own properties.
 */
async function listBookings(req, res) {
  const isOwner = req.user.role === "owner";

  const bookings = await prisma.booking.findMany({
    where: isOwner
      ? { property: { ownerId: req.user.id } }
      : { tenantId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      property: { select: { id: true, title: true, location: true, images: true, ownerId: true } },
      tenant: { select: { id: true, fullName: true, phone: true, avatarUrl: true } },
      unit: { select: { id: true, label: true, name: true, price: true } },
    },
  });

  res.json({
    bookings: bookings.map((b) => ({
      id: b.id,
      status: b.status,
      viewingDate: b.viewingDate,
      awaitingPayment: b.awaitingPayment,
      createdAt: b.createdAt,
      propertyId: b.property.id,
      title: b.property.title,
      location: b.property.location,
      image: b.property.images[0] || null,
      unitId: b.unit?.id || null,
      unitLabel: b.unit?.label || null,
      unitName: b.unit?.name || null,
      tenantId: b.tenant.id,
      tenantName: displayName(b.tenant, "Tenant"),
      tenantPhone: b.tenant.phone,
      tenantAvatar: b.tenant.avatarUrl,
    })),
  });
}

/** Tenant requests a viewing. Starts as "pending" until the owner acts. */
async function createBooking(req, res) {
  const { propertyId, unitId, viewingDate } = req.body;

  if (!propertyId || !viewingDate) {
    return res.status(400).json({ message: "propertyId and viewingDate are required" });
  }

  const date = new Date(viewingDate);
  if (Number.isNaN(date.getTime())) {
    return res.status(400).json({ message: "viewingDate is not a valid date" });
  }
  if (date.getTime() < Date.now()) {
    return res.status(400).json({ message: "Pick a date in the future" });
  }

  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    include: { units: true },
  });
  if (!property) return res.status(404).json({ message: "Listing not found" });
  if (property.status !== "verified") {
    return res.status(400).json({ message: "This listing is not verified yet" });
  }
  if (property.ownerId === req.user.id) {
    return res.status(400).json({ message: "You cannot book your own listing" });
  }

  // A block needs to know which unit. A single home does not.
  const isBlock = property.units.length > 1;
  let unit = null;

  if (unitId) {
    unit = property.units.find((u) => u.id === unitId);
    if (!unit) return res.status(404).json({ message: "That unit isn't part of this listing" });
    if (unit.status !== "vacant") {
      return res.status(409).json({ message: `Unit ${unit.label} has already been taken.` });
    }
  } else if (isBlock) {
    return res.status(400).json({ message: "Pick which unit you'd like to view" });
  }

  const existing = await prisma.booking.findFirst({
    where: {
      propertyId,
      tenantId: req.user.id,
      unitId: unit ? unit.id : null,
      status: { in: ["pending", "approved"] },
    },
  });
  if (existing) {
    return res.status(409).json({
      message: unit
        ? `You already asked to view unit ${unit.label}`
        : "You already have a viewing request for this home",
    });
  }

  const booking = await prisma.booking.create({
    data: {
      propertyId,
      unitId: unit ? unit.id : null,
      tenantId: req.user.id,
      viewingDate: date,
      status: "pending",
    },
  });

  res.status(201).json({ booking });
}

/** Owner approves or rejects. Tenant can reschedule or cancel. */
async function updateBooking(req, res) {
  const { id } = req.params;
  const { status, viewingDate } = req.body;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { property: { select: { ownerId: true } } },
  });
  if (!booking) return res.status(404).json({ message: "Booking not found" });

  const isOwner = booking.property.ownerId === req.user.id;
  const isTenant = booking.tenantId === req.user.id;
  if (!isOwner && !isTenant) {
    return res.status(403).json({ message: "This booking is not yours" });
  }

  const data = {};

  if (status) {
    // Only the owner decides yes or no. Only the tenant can cancel.
    if (["approved", "rejected"].includes(status)) {
      if (!isOwner) return res.status(403).json({ message: "Only the owner can approve or reject" });
      data.status = status;
      // Once approved, the tenant owes a deposit.
      if (status === "approved") data.awaitingPayment = true;
    } else if (status === "completed") {
      if (!isOwner) return res.status(403).json({ message: "Only the owner can close a booking" });
      data.status = status;
    } else {
      return res.status(400).json({ message: "Unknown status" });
    }
  }

  if (viewingDate) {
    if (!isTenant) return res.status(403).json({ message: "Only the tenant can change the date" });
    const date = new Date(viewingDate);
    if (Number.isNaN(date.getTime()) || date.getTime() < Date.now()) {
      return res.status(400).json({ message: "Pick a valid future date" });
    }
    data.viewingDate = date;
    data.status = "pending"; // a new date needs fresh approval
  }

  const updated = await prisma.booking.update({ where: { id }, data });
  res.json({ booking: updated });
}

/** Tenant cancels their own request. */
async function deleteBooking(req, res) {
  const { id } = req.params;

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.tenantId !== req.user.id) {
    return res.status(403).json({ message: "This booking is not yours" });
  }

  await prisma.booking.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listBookings, createBooking, updateBooking, deleteBooking };