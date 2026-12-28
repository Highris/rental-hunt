/**
 * Saves a property's units. Each row is one real unit with its own
 * label and status. Units with an id are updated, new ones created,
 * and any left out are removed.
 */
async function replaceUnits(client, propertyId, units) {
  const seen = new Set();
  const keepIds = [];

  for (const [i, raw] of units.entries()) {
    const label = String(raw.label || "").trim() || `Unit ${i + 1}`;
    const key = label.toLowerCase();
    if (seen.has(key)) {
      const err = new Error(`Two units are both called "${label}". Give each one a different label.`);
      err.status = 400;
      throw err;
    }
    seen.add(key);

    const data = {
      label,
      name: String(raw.name || "").trim() || "Unit",
      beds: Math.max(0, Number(raw.beds) || 0),
      baths: Math.max(0, Number(raw.baths) || 0),
      sqft: Math.max(0, Number(raw.sqft) || 0),
      furnishing: raw.furnishing || "Unfurnished",
      price: Math.max(0, Number(raw.price) || 0),
      deposit: Math.max(0, Number(raw.deposit) || 0),
      status: ["vacant", "reserved", "occupied"].includes(raw.status) ? raw.status : "vacant",
      note: raw.note?.trim() || null,
      position: i,
    };

    if (raw.id) {
      const updated = await client.unit.updateMany({ where: { id: raw.id, propertyId }, data });
      if (updated.count) {
        keepIds.push(raw.id);
        continue;
      }
    }

    const created = await client.unit.create({ data: { ...data, propertyId } });
    keepIds.push(created.id);
  }

  await client.unit.deleteMany({ where: { propertyId, id: { notIn: keepIds } } });
  await syncProperty(client, propertyId);
}

/**
 * Copies the cheapest free unit onto the property, so search, cards and
 * filters keep working without knowing about units.
 */
async function syncProperty(client, propertyId) {
  const units = await client.unit.findMany({
    where: { propertyId },
    orderBy: { price: "asc" },
  });
  if (units.length === 0) return;

  const free = units.filter((u) => u.status === "vacant");
  const shown = free.length ? free : units;
  const headline = shown[0];
  const prices = shown.map((u) => u.price);

  await client.property.update({
    where: { id: propertyId },
    data: {
      totalUnits: units.length,
      availableUnits: free.length,
      price: Math.min(...prices),
      maxPrice: Math.max(...prices),
      deposit: headline.deposit,
      beds: headline.beds,
      baths: headline.baths,
      sqft: headline.sqft,
      furnishing: headline.furnishing,
    },
  });
}

module.exports = { replaceUnits, syncProperty };