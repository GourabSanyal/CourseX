/**
 * Idempotent seed for local / characterisation DB.
 * Usage: yarn workspace db seed
 *
 * Uses plaintext admin password intentionally — matches current NextAuth
 * credentials provider (D2 is fixed in Phase 2 with salted hashes).
 */
import mongoose from "mongoose";
import { Admin, Course, User } from "../src/index";
import {
  demoAdmin,
  demoCourses,
  demoLearner,
} from "@coursex/test-utils/fixtures";

async function seed() {
  const uri = process.env.DB_CONNECTION_URL;
  if (!uri) {
    throw new Error("DB_CONNECTION_URL is required (load .env.dev first)");
  }

  await mongoose.connect(uri);
  console.log("Connected:", uri.replace(/\/\/.*@/, "//***@"));

  let admin = await Admin.findOne({ email: demoAdmin.email });
  if (!admin) {
    admin = await Admin.create(demoAdmin);
    console.log("Created admin:", demoAdmin.email);
  } else {
    console.log("Admin already exists:", demoAdmin.email);
  }

  let learner = await User.findOne({ email: demoLearner.email });
  if (!learner) {
    learner = await User.create({
      ...demoLearner,
      purchasedCourses: [],
      cart: [],
    });
    console.log("Created learner:", demoLearner.email);
  } else {
    console.log("Learner already exists:", demoLearner.email);
  }

  for (const course of demoCourses) {
    const existing = await Course.findOne({ title: course.title });
    if (existing) {
      console.log("Course exists:", course.title);
      continue;
    }
    const created = await Course.create(course);
    await Admin.findByIdAndUpdate(admin._id, {
      $addToSet: { createdCourses: created._id },
    });
    console.log("Created course:", course.title);
  }

  await mongoose.disconnect();
  console.log("Seed complete.");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
