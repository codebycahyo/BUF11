import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "DATABASE_URL belum dikonfigurasi di environment server. Hubungkan Neon Postgres terlebih dahulu."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export type SqlClient = NeonQueryFunction<false, false>;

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
 * Membuat tabel & index secara idempoten.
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
        CREATE INDEX IF NOT EXISTS idx_buf_attendances_lower_name_origin
        ON buf_attendances (LOWER(TRIM(full_name)), LOWER(TRIM(origin)))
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
      await sql`
        CREATE TABLE IF NOT EXISTS buf_guestbook (
          id BIGSERIAL PRIMARY KEY,
          full_name VARCHAR(100) NOT NULL,
          origin VARCHAR(140) NOT NULL,
          role VARCHAR(60) NOT NULL,
          rating SMALLINT NOT NULL DEFAULT 5,
          message VARCHAR(400) NOT NULL,
          is_featured BOOLEAN NOT NULL DEFAULT FALSE,
          dedupe_key CHAR(64) NOT NULL UNIQUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_guestbook_featured
        ON buf_guestbook (is_featured, created_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS buf_booth_visits (
          id BIGSERIAL PRIMARY KEY,
          pass_code VARCHAR(16) NOT NULL,
          campus_slug VARCHAR(80) NOT NULL,
          campus_name VARCHAR(160) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (pass_code, campus_slug)
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_booth_visits_slug
        ON buf_booth_visits (campus_slug)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_booth_visits_pass
        ON buf_booth_visits (pass_code)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS buf_session_checkins (
          id BIGSERIAL PRIMARY KEY,
          pass_code VARCHAR(16) NOT NULL,
          session_day VARCHAR(16) NOT NULL,
          class_label VARCHAR(80),
          source VARCHAR(24) NOT NULL DEFAULT 'proyektor',
          device_hash VARCHAR(64),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (pass_code, session_day)
        )
      `;
      await sql`
        ALTER TABLE buf_session_checkins
        ADD COLUMN IF NOT EXISTS device_hash VARCHAR(64)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_session_checkins_day_created
        ON buf_session_checkins (session_day, created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_buf_session_checkins_class_created
        ON buf_session_checkins (class_label, created_at DESC)
      `;
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_buf_session_checkins_day_device
        ON buf_session_checkins (session_day, device_hash)
        WHERE device_hash IS NOT NULL
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

function getPgCode(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    return String((err as { code?: unknown }).code ?? "");
  }
  return "";
}

function isTransientDbError(err: unknown): boolean {
  const code = getPgCode(err);
  // 53200 out_of_memory, 53300 too_many_connections, 40001 serialization_failure, 08* connection errors
  if (code === "53200" || code === "53300" || code === "40001" || code.startsWith("08")) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : "";
  return (
    msg.includes("out of memory") ||
    msg.includes("too many clients") ||
    msg.includes("connection") ||
    msg.includes("fetch failed")
  );
}

/**
 * Menjalankan operasi DB tanpa DDL tambahan di jalur panas:
 * - Hanya membuat tabel/kolom (ensureSchema) jika terjadi error 42P01 (tabel belum ada) atau 42703 (kolom baru belum dimigrasi).
 * - Retry otomatis berjeda acak (jitter) jika Neon mengalami lonjakan memori/koneksi sementara.
 */
export async function withDb<T>(operation: (sql: SqlClient) => Promise<T>): Promise<T> {
  const sql = getSql();
  let schemaChecked = false;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await operation(sql);
    } catch (err) {
      const pgCode = getPgCode(err);
      if ((pgCode === "42P01" || pgCode === "42703") && !schemaChecked) {
        schemaChecked = true;
        schemaReadyPromise = null;
        await ensureSchema();
        continue;
      }
      if (isTransientDbError(err) && attempt < 2) {
        const jitterMs = 150 + Math.floor(Math.random() * 300) * (attempt + 1);
        await new Promise((resolve) => setTimeout(resolve, jitterMs));
        continue;
      }
      throw err;
    }
  }

  throw new Error("Operasi database gagal setelah percobaan ulang.");
}
