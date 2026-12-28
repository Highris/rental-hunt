require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

async function main() {
  const properties = await prisma.property.findMany({
    where: {
      units: {
        none: {},
      },
    },
  });

  console.log(`Found ${properties.length} properties without units.`);

  let processed = 0;

  for (const p of properties) {
    const isRented = p.status === "rented";

    await prisma.$transaction(async (tx) => {
      // Create a default unit for the property
      await tx.unit.create({
        data: {
          propertyId: p.id,
          label: "Unit 1",
          name: p.propertyType || "Whole Property",
          beds: p.beds,
          baths: p.baths,
          sqft: p.sqft,
          furnishing: p.furnishing,
          price: p.price,
          deposit: p.deposit,
          status: isRented ? "occupied" : "vacant",
          position: 0,
        },
      });

      // Update property unit statistics
      await tx.property.update({
        where: {
          id: p.id,
        },
        data: {
          totalUnits: 1,
          availableUnits: isRented ? 0 : 1,
          maxPrice: p.price,
        },
      });
    });

    processed++;

    console.log(`Successfully processed: ${p.title}`);
  }

  console.log(`Successfully backfilled ${processed} properties.`);
}

main()
  .catch((e) => {
    console.error("Backfill failed:", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });