import pg from "pg";

// One shared pool of connections to Postgres.
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || "postgres://localhost:5432/airdraw",
});

/** Run a query with parameters ($1, $2, ...) and return the rows. */
export async function query(sql, params = []) {
  const result = await pool.query(sql, params);
  return result.rows;
}
