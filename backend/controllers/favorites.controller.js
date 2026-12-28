const prisma = require("../config/prisma");

/** All homes the logged-in user has saved, newest first. */
async function listFavorites(req, res) {
  const favorites = await prisma.favorite.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: { property: true },
  });

  res.json({ favorites: favorites.map((f) => f.property) });
}

/** Save a home. Saving it twice does nothing, no error. */
async function addFavorite(req, res) {
  const { propertyId } = req.body;
  if (!propertyId) {
    return res.status(400).json({ message: "propertyId is required" });
  }

  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property) return res.status(404).json({ message: "Listing not found" });

  await prisma.favorite.upsert({
    where: { userId_propertyId: { userId: req.user.id, propertyId } },
    update: {},
    create: { userId: req.user.id, propertyId },
  });

  res.status(201).json({ saved: true });
}

/** Un-save a home. */
async function removeFavorite(req, res) {
  await prisma.favorite.deleteMany({
    where: { userId: req.user.id, propertyId: req.params.propertyId },
  });
  res.status(204).send();
}

module.exports = { listFavorites, addFavorite, removeFavorite };