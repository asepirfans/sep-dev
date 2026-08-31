import postgres from "postgres";
import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";

dotenv.config({ path: ".env.local" });

async function main() {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) {
    console.error("Missing database connection URL.");
    process.exit(1);
  }

  const sql = postgres(url, { max: 1 });
  console.log("Connecting to Supabase to apply RLS policies...");

  const rlsSql = fs.readFileSync(path.join(__dirname, "migrations", "rls.sql"), "utf-8");

  try {
    await sql.unsafe(rlsSql);
    console.log("RLS policies applied successfully!");
  } catch (error) {
    console.error("Failed to apply RLS:", error);
  } finally {
    await sql.end();
  }
}

main();
