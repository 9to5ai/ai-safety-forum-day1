import { database } from "../src/lib/db";
import { seedDatabase } from "../src/lib/seed";

seedDatabase(database());
console.log("AAP demo records seeded.");

