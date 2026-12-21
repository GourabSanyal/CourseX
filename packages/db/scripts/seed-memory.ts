/**
 * Seed against mongodb-memory-server and print the URI.
 * Useful when Atlas is unreachable: yarn workspace db seed:memory
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { Admin, Course, User } from "../src/index";
import {
  demoAdmin,
  demoCourses,
  demoLearner,
} from "@coursex/test-utils/fixtures";

async function main() {
  const memory = await MongoMemoryServer.create();
  const uri = memory.getUri("coursex-dev");
  process.env.DB_CONNECTION_URL = uri;
  await mongoose.connect(uri);

  const admin = await Admin.create(demoAdmin);
  await User.create({ ...demoLearner, purchasedCourses: [], cart: [] });
  for (const course of demoCourses) {
    const created = await Course.create(course);
    await Admin.findByIdAndUpdate(admin._id, {
      $addToSet: { createdCourses: created._id },
    });
  }

  console.log("Memory Mongo seeded.");
  console.log("DB_CONNECTION_URL=" + uri);
  console.log("Keeping process alive — Ctrl+C to stop.");
  await new Promise(() => {});
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
