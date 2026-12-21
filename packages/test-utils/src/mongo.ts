import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer: MongoMemoryServer | null = null;

export async function startMemoryMongo(): Promise<string> {
  if (memoryServer) {
    return memoryServer.getUri();
  }
  memoryServer = await MongoMemoryServer.create();
  return memoryServer.getUri();
}

export async function stopMemoryMongo(): Promise<void> {
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
