import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seed complete — recipes ship as static data in src/lib/recipes.ts");
  console.log("Database is ready for users, purchases, week plans, pantry, favorites, history.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
