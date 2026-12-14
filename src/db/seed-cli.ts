import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  const { seedDatabase } = await import("./seed");
  const { closeDb } = await import("./index");
  await seedDatabase();
  console.log("Seeded the Helio demo workspace.");
  await closeDb();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
