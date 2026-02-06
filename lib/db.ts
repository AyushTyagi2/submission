import { Pool } from "pg";

// Prevent multiple pools in Next.js dev (hot reload safe)
declare global {
  // eslint-disable-next-line no-var
  var _pgPool: Pool | undefined;
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not defined");
}

export const pool =
  global._pgPool ??
  (global._pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    ssl: {
      rejectUnauthorized: false, // required for Neon
    },
  }));

export const query = (text: string, params?: any[]) =>
  pool.query(text, params);

export const queryWithTimeout = async (
  text: string,
  params?: any[],
  timeoutMs = 5000
) => {
  const client = await pool.connect();
  try {
    await client.query(`SET statement_timeout = ${timeoutMs}`);
    return await client.query(text, params);
  } finally {
    client.release();
  }
};

export default pool;
