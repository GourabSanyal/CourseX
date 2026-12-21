/**
 * Idempotent seed for local / characterisation DB.
 * Better Auth users get salted hashes (D2). Legacy Admin/User rows remain for
 * cart/ownership until Phase 3 migration — Admin.password is NOT written.
 */
import mongoose from "mongoose";
import { Admin, Course, User } from "../src/index";
import {
  demoAdmin,
  demoCourses,
  demoLearner,
} from "@coursex/test-utils/fixtures";
import { seedBetterAuthUsers } from "./seed-better-auth";

async function seed() {
  const uri = process.env.DB_CONNECTION_URL;
  if (!uri) {
    throw new Error("DB_CONNECTION_URL is required (load .env.dev first)");
  }

  await mongoose.connect(uri);
  console.log("Connected:", uri.replace(/\/\/.*@/, "//***@"));

  let admin = await Admin.findOne({ email: demoAdmin.email });
  if (!admin) {
    admin = await Admin.create({
      username: demoAdmin.username,
      email: demoAdmin.email,
      role: "admin",
      createdCourses: [],
    });
    console.log("Created legacy admin row:", demoAdmin.email);
  } else {
    console.log("Legacy admin exists:", demoAdmin.email);
  }

  let learner = await User.findOne({ email: demoLearner.email });
  if (!learner) {
    learner = await User.create({
      username: demoLearner.username,
      email: demoLearner.email,
      role: "user",
      purchasedCourses: [],
      cart: [],
    });
    console.log("Created legacy learner row:", demoLearner.email);
  } else {
    console.log("Legacy learner exists:", demoLearner.email);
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

  await seedBetterAuthUsers(uri, [
    {
      email: demoAdmin.email,
      password: demoAdmin.password,
      name: demoAdmin.username,
      role: "admin",
    },
    {
      email: demoLearner.email,
      password: demoLearner.password,
      name: demoLearner.username,
      role: "learner",
    },
  ]);

  console.log("Seed complete.");
  console.log("Demo admin:", demoAdmin.email, "/", demoAdmin.password);
  console.log("Demo learner:", demoLearner.email, "/", demoLearner.password);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
