import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "DATABASE_URL belum dikonfigurasi di environment server. Hubungkan Neon Postgres terlebih dahulu."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

type SqlClient = NeonQueryFunction<false, false>;

let cachedSql: SqlClient | null = null;
let schemaReadyPromise: Promise<void> | null = null;

/**
 * Lazy-initialized Neon HTTP client.
 * Menggunakan HTTP fetch per query agar aman untuk 1.000+ koneksi bersamaan di Vercel Serverless
 * tanpa kehabisan slot koneksi TCP Postgres.
 */
export function getSql(): SqlClient {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new DatabaseNotConfiguredError();
  }
  if (!cachedSql) {
    cachedSql = neon(connectionString);
  }
  return cachedSql;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Membuat tabel & index secara idempoten sekali per cold-start instance.
 */
export async function ensureSchema(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS buf_attendances (
          id BIGSERIAL PRIMARY KEY,
          pass_code VARCHAR(16) NOT NULL UNIQUE,
          full_name VARCHAR(100) NOT NULL,
          origin VARCHAR(140) NOT NULL,
          role VARCHAR(60) NOT NULL,
          visit_day VARCHAR(24) NOT NULL,
          phone VARCHAR(24),
          interest VARCHAR(120),
          dedupe_key CHAR(64) NOT NULL UNIQUE,
          checked_in BOOLEAN NOT NULL DEFAULT FALSE,
          checked_in_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_attendances_created_at
        ON buf_attendances (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_attendances_role_day
        ON buf_attendances (role, visit_day)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_attendances_checked_in
        ON buf_attendances (checked_in)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS buf_proposal_leads (
          id BIGSERIAL PRIMARY KEY,
          full_name VARCHAR(100) NOT NULL,
          organization VARCHAR(140) NOT NULL,
          whatsapp VARCHAR(24) NOT NULL,
          proposal_type VARCHAR(32) NOT NULL,
          notes VARCHAR(280),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_proposal_leads_created_at
        ON buf_proposal_leads (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_proposal_leads_type
        ON buf_proposal_leads (proposal_type)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS buf_rate_limits (
          bucket_key VARCHAR(128) PRIMARY KEY,
          hit_count INTEGER NOT NULL,
          reset_at TIMESTAMPTZ NOT NULL
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_rate_limits_reset_at
        ON buf_rate_limits (reset_at)
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}
