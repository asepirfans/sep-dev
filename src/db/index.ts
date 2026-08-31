import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

// Direct URL provides significantly lower latency for Node.js backend queries
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL || "";

if (!connectionString) {
  console.warn("⚠️ Warning: No database connection string found in environment variables.");
}

const client = postgres(connectionString, {
  prepare: false,
  max: 5,
  idle_timeout: 30,
  connect_timeout: 10,
  ssl: "require",
});

export const db = drizzle(client, { schema });
