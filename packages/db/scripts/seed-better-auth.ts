/**
 * Seed Better Auth `user` + credential `account` with salted password hashes (D2).
 * Never stores plaintext passwords. IDs use Mongo ObjectId (`id` ↔ `_id` in the adapter).
 */
import { MongoClient, ObjectId, type Db } from "mongodb";
import { hashPassword } from "better-auth/crypto";

export type AuthSeedUser = {
  email: string;
  password: string;
  name: string;
  role: "admin" | "learner";
};

export async function seedBetterAuthUsers(
  uri: string,
  users: AuthSeedUser[],
): Promise<void> {
  const client = new MongoClient(uri);
  await client.connect();
  try {
    const db = client.db();
    for (const u of users) {
      await upsertCredentialUser(db, u);
    }
  } finally {
    await client.close();
  }
}

async function upsertCredentialUser(db: Db, u: AuthSeedUser): Promise<void> {
  const userCol = db.collection("user");
  const accountCol = db.collection("account");
  const hashed = await hashPassword(u.password);
  const now = new Date();

  const existing = await userCol.findOne({ email: u.email });
  if (existing) {
    await userCol.updateOne(
      { _id: existing._id },
      { $set: { role: u.role, name: u.name, updatedAt: now } },
    );
    const account = await accountCol.findOne({
      userId: existing._id,
      providerId: "credential",
    });
    if (account) {
      await accountCol.updateOne(
        { _id: account._id },
        { $set: { password: hashed, updatedAt: now } },
      );
    } else {
      await accountCol.insertOne({
        accountId: String(existing._id),
        providerId: "credential",
        userId: existing._id,
        password: hashed,
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log("Better Auth user exists (role/password refreshed):", u.email);
    return;
  }

  const userId = new ObjectId();
  await userCol.insertOne({
    _id: userId,
    name: u.name,
    email: u.email,
    emailVerified: true,
    image: null,
    createdAt: now,
    updatedAt: now,
    role: u.role,
  });

  await accountCol.insertOne({
    accountId: userId.toString(),
    providerId: "credential",
    userId,
    password: hashed,
    createdAt: now,
    updatedAt: now,
  });

  console.log("Created Better Auth user:", u.email, `(${u.role})`);
}
