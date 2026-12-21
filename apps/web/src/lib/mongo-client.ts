import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as {
  _coursexMongo?: { client: MongoClient; db: Db; uri: string };
};

const BUILD_PLACEHOLDER = "mongodb://127.0.0.1:27017/coursex-build";

/**
 * Native Mongo client for Better Auth (Mongoose stays for domain models).
 * Atlas (mongodb+srv) gets `client` for transactions; standalone/memory does not.
 */
export function getMongoForAuth(): {
  client: MongoClient;
  db: Db;
  useTransactions: boolean;
} {
  const uri =
    process.env.DB_CONNECTION_URL ||
    (process.env.NEXT_PHASE === "phase-production-build"
      ? BUILD_PLACEHOLDER
      : undefined);

  if (!uri) {
    throw new Error("Missing DB_CONNECTION_URL for Better Auth");
  }

  if (globalForMongo._coursexMongo?.uri === uri) {
    const { client, db } = globalForMongo._coursexMongo;
    return {
      client,
      db,
      useTransactions: uri.includes("mongodb+srv") || uri.includes("replicaSet="),
    };
  }

  const client = new MongoClient(uri);
  const db = client.db();
  globalForMongo._coursexMongo = { client, db, uri };

  return {
    client,
    db,
    useTransactions: uri.includes("mongodb+srv") || uri.includes("replicaSet="),
  };
}
