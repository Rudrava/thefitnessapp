import { db } from "./index";
import { users } from "./schema";
import { eq } from "drizzle-orm";
import { seedWeightLossTemplates } from "./seed-templates";

async function main() {
  console.log("🌱 Starting template seeding...\n");

  // Get the first trainer user, or create a system user
  const trainer = await db.query.users.findFirst({
    where: eq(users.role, "trainer"),
  });

  if (!trainer) {
    console.log("❌ No trainer found in database.");
    console.log("💡 Please create a trainer user first:");
    console.log("   UPDATE users SET role = 'trainer' WHERE email = 'your-email@example.com';");
    process.exit(1);
  }

  console.log(`✓ Found trainer: ${trainer.name} (${trainer.email})`);
  console.log(`  Using trainer ID: ${trainer.id}\n`);

  await seedWeightLossTemplates(trainer.id);

  console.log("\n✅ Seeding complete!");
  console.log("📝 Templates are marked as public and can be viewed by all users.");
  
  process.exit(0);
}

main().catch((error) => {
  console.error("❌ Error seeding templates:", error);
  process.exit(1);
});
