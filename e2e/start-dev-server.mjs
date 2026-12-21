import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "e2e/.auth");

const demoAdmin = {
  username: "Demo Admin",
  email: "admin@coursex.dev",
  password: "AdminDemo123!",
  role: "admin",
};

const demoLearner = {
  username: "Demo Learner",
  email: "learner@coursex.dev",
  role: "user",
};

const demoCourses = [
  {
    title: "TypeScript Fundamentals",
    description: "Types, generics, and patterns for production apps.",
    price: 499,
    imageLink:
      "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800",
    published: true,
  },
  {
    title: "Next.js App Router Deep Dive",
    description: "RSC, streaming, and data fetching that scales.",
    price: 799,
    imageLink:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800",
    published: true,
  },
  {
    title: "MongoDB for Product Engineers",
    description: "Schema design, indexes, and aggregation pipelines.",
    price: 599,
    imageLink:
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800",
    published: true,
  },
  {
    title: "Payments with Razorpay",
    description: "Orders, signatures, webhooks, and idempotent enrollments.",
    price: 399,
    imageLink:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800",
    published: true,
  },
  {
    title: "Draft: Internal Only",
    description: "Unpublished course used in characterisation tests.",
    price: 99,
    imageLink:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
    published: false,
  },
];

async function seed(uri) {
  await mongoose.connect(uri);

  const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    role: String,
    purchasedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
    cart: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
  });
  const adminSchema = new mongoose.Schema({
    username: String,
    email: String,
    role: String,
    password: String,
    createdCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
  });
  const courseSchema = new mongoose.Schema({
    title: String,
    description: String,
    price: Number,
    imageLink: String,
    published: Boolean,
  });

  const User = mongoose.models.User || mongoose.model("User", userSchema);
  const Admin = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
  const Course =
    mongoose.models.Course || mongoose.model("Course", courseSchema);

  await User.deleteMany({});
  await Admin.deleteMany({});
  await Course.deleteMany({});

  const admin = await Admin.create(demoAdmin);
  await User.create({ ...demoLearner, purchasedCourses: [], cart: [] });

  for (const course of demoCourses) {
    const created = await Course.create(course);
    await Admin.findByIdAndUpdate(admin._id, {
      $addToSet: { createdCourses: created._id },
    });
  }

  await mongoose.disconnect();
}

const memory = await MongoMemoryServer.create();
const dbUrl = memory.getUri("coursex-e2e");
await seed(dbUrl);

mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, "db-url.txt"), dbUrl);
console.log("[e2e] memory Mongo seeded at", dbUrl);

const env = {
  ...process.env,
  DB_CONNECTION_URL: dbUrl,
  NEXTAUTH_URL: "http://localhost:3000",
};

const child = spawn(
  "yarn",
  ["workspace", "client", "dev", "--hostname", "localhost", "--port", "3000"],
  { cwd: root, env, stdio: "inherit", shell: true },
);

const shutdown = async () => {
  child.kill("SIGTERM");
  await memory.stop();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

child.on("exit", async (code) => {
  await memory.stop();
  process.exit(code ?? 1);
});
