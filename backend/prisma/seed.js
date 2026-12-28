const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
require("dotenv").config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const owner = await prisma.user.upsert({
    where: { phone: "+254733998877" },
    update: {},
    create: {
      fullName: "Rental Hunt Partner Homes",
      phone: "+254733998877",
      role: "owner",
    },
  });

  const listings = [
    {
      id: "elite-heights-duplex",
      title: "Elite Heights Duplex",
      price: 85000,
      deposit: 170000,
      location: "Riverside, Westlands",
      neighborhood: "Westlands",
      beds: 2,
      baths: 2,
      sqft: 1200,
      furnishing: "Semi-furnished",
      status: "verified",
      verifiedDate: new Date("2026-07-12"),
      tags: ["GYM", "POOL", "FIBER OPTIC"],
      amenities: ["High-speed WiFi", "Gym / Pool", "Secure Parking", "Backup Generator", "24/7 Security"],
      description:
        "A bright, airy duplex tucked into a quiet cul-de-sac in Riverside, five minutes' walk from Westlands' restaurants and malls.",
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75",
      ],
      latitude: -1.2634,
      longitude: 36.8047,
    },
    {
      id: "serene-kilimani-studio",
      title: "Serene Kilimani Studio",
      price: 45000,
      deposit: 90000,
      location: "Argwings Kodhek, Kilimani",
      neighborhood: "Kilimani",
      beds: 1,
      baths: 1,
      sqft: 650,
      furnishing: "Unfurnished",
      status: "verified",
      verifiedDate: new Date("2026-06-28"),
      tags: ["ELEVATOR", "CCTV", "BACKUP GEN"],
      amenities: ["Elevator", "CCTV Surveillance", "Backup Generator", "Secure Parking"],
      description:
        "A compact, well-lit studio in the heart of Kilimani, ideal for a single professional.",
      images: [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
      ],
      latitude: -1.2921,
      longitude: 36.7872,
    },
    {
      id: "karen-garden-manor",
      title: "Karen Garden Manor",
      price: 220000,
      deposit: 440000,
      location: "Mbagathi Ridge, Karen",
      neighborhood: "Karen",
      beds: 4,
      baths: 4,
      sqft: 4500,
      furnishing: "Fully furnished",
      status: "verified",
      verifiedDate: new Date("2026-07-03"),
      tags: ["GARDEN", "DSQ", "SECURITY"],
      amenities: ["Landscaped Garden", "DSQ", "24/7 Security", "Borehole", "Backup Generator", "Secure Parking"],
      description:
        "A gated, fully-furnished family home set on a mature quarter-acre garden plot in Karen.",
      images: [
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=75",
      ],
      latitude: -1.3572,
      longitude: 36.7108,
    },
    {
      id: "lavington-garden-flat",
      title: "Lavington Garden Flat",
      price: 68000,
      deposit: 136000,
      location: "James Gichuru Rd, Lavington",
      neighborhood: "Lavington",
      beds: 2,
      baths: 1,
      sqft: 950,
      furnishing: "Semi-furnished",
      status: "pending",
      tags: ["GARDEN", "PARKING"],
      amenities: ["Shared Garden", "Secure Parking", "Borehole"],
      description:
        "Newly listed 2-bedroom garden flat in a leafy, low-density block in Lavington. Awaiting physical verification.",
      images: [
        "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1200&q=75",
      ],
      latitude: -1.281,
      longitude: 36.769,
    },
  ];

  for (const listing of listings) {
    await prisma.property.upsert({
      where: { id: listing.id },
      update: {},
      create: { ...listing, ownerId: owner.id },
    });
  }

  console.log(`Seeded ${listings.length} properties under owner ${owner.fullName}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());