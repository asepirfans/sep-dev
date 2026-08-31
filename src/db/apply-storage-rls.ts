import postgres from "postgres";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const dbUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!dbUrl) {
  console.error("No database URL found in .env.local");
  process.exit(1);
}

const sql = postgres(dbUrl);

async function main() {
  try {
    console.log("Applying Storage RLS policy for 'assets' bucket...");

    // Create policy for public insert
    await sql.unsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Allow public uploads to assets'
        ) THEN
          CREATE POLICY "Allow public uploads to assets" ON storage.objects
          FOR INSERT
          WITH CHECK (bucket_id = 'assets');
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Allow public reads from assets'
        ) THEN
          CREATE POLICY "Allow public reads from assets" ON storage.objects
          FOR SELECT
          USING (bucket_id = 'assets');
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Allow public updates to assets'
        ) THEN
          CREATE POLICY "Allow public updates to assets" ON storage.objects
          FOR UPDATE
          USING (bucket_id = 'assets');
        END IF;
      END
      $$;
    `);

    console.log("✅ Successfully created RLS policies for 'assets' storage bucket!");
  } catch (err: any) {
    console.error("Failed to apply RLS policy:", err.message);
  } finally {
    await sql.end();
  }
}

main();
