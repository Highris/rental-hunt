require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { normalizePhone } = require("../utils/normalizeIdentifier");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const raw = process.argv[2];
  if (!raw) {
    console.log("Usage: node prisma/make-admin.js <phone number>");
    process.exit(1);
  }

  const phone = normalizePhone(raw);
  const user = await prisma.user.upsert({
    where: { phone },
    update: { role: "admin" },
    create: { phone, fullName: "", role: "admin" },
  });

  console.log(`${phone} is now an admin (id ${user.id}). Log in with this number to open /dashboard/admin.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());