import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { config } from "../config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../../data");
const dataFile = path.join(dataDir, "app-db.json");

const sampleMembers = [
  {
    id: "member-demo-1",
    name: "Demo Member",
    phone: "+60123456789",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const defaultDb = async () => ({
  users: [
    {
      id: "user-admin",
      username: config.seedAdminUsername,
      passwordHash: await bcrypt.hash(config.seedAdminPassword, 10),
      role: "admin",
      createdAt: new Date().toISOString()
    }
  ],
  sessions: [],
  members: sampleMembers,
  invoiceAuditLogs: []
});

const ensureDbFile = async () => {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(dataFile);
  } catch {
    const db = await defaultDb();
    await fs.writeFile(dataFile, JSON.stringify(db, null, 2));
  }
};

export class JsonStore {
  async read() {
    await ensureDbFile();
    const raw = await fs.readFile(dataFile, "utf8");
    return JSON.parse(raw);
  }

  async write(db) {
    await ensureDbFile();
    const tmpFile = `${dataFile}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2));
    await fs.rename(tmpFile, dataFile);
    return db;
  }

  async update(mutator) {
    const db = await this.read();
    const result = await mutator(db);
    await this.write(db);
    return result;
  }
}

export const store = new JsonStore();
