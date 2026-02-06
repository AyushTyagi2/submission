// app/api/db-health/route.ts
import { pool } from "@/lib/db";

export async function GET() {
    

  const r = await pool.query("SELECT 1");
  console.log("DATABASE_URL ACTUAL =", process.env.DATABASE_URL);
  return Response.json({ ok: true });
}
