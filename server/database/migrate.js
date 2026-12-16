import '../src/config/loadEnv.js';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from '../src/config/database.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = path.join(currentDirectory, 'migrations');
const legacyCollectionTables = {
  rooms: 'hotel_rooms',
  dining: 'restaurant_venues',
  events: 'event_venues',
};

async function migrateLegacyCollections(connection) {
  for (const [contentKey, table] of Object.entries(legacyCollectionTables)) {
    const [rows] = await connection.execute(
      'SELECT content_value FROM site_content WHERE content_key = ? LIMIT 1',
      [contentKey],
    );
    if (rows.length === 0) continue;

    const legacyValue = typeof rows[0].content_value === 'string'
      ? JSON.parse(rows[0].content_value)
      : rows[0].content_value;
    if (!legacyValue || typeof legacyValue !== 'object' || Array.isArray(legacyValue)) {
      throw new Error(`Cannot migrate invalid legacy content for "${contentKey}".`);
    }

    for (const [slug, record] of Object.entries(legacyValue)) {
      if (!slug || slug.length > 255 || !record || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error(`Cannot migrate invalid "${contentKey}" record "${slug}".`);
      }

      await connection.execute(
        `INSERT INTO ${table} (slug, record_data)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE slug = VALUES(slug)`,
        [slug, JSON.stringify(record)],
      );
    }

    await connection.execute(
      'DELETE FROM site_content WHERE content_key = ?',
      [contentKey],
    );
    console.log(`Migrated legacy ${contentKey} content to ${table}.`);
  }
}

async function runMigrations() {
  const connection = await pool.getConnection();

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        migration_name VARCHAR(190) PRIMARY KEY,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    const [appliedRows] = await connection.query('SELECT migration_name FROM schema_migrations');
    const applied = new Set(appliedRows.map((row) => row.migration_name));
    const files = (await readdir(migrationsDirectory))
      .filter((file) => file.endsWith('.sql'))
      .sort();

    for (const file of files) {
      if (applied.has(file)) continue;

      const sql = await readFile(path.join(migrationsDirectory, file), 'utf8');
      const statements = sql.split(/;\s*(?:\r?\n|$)/).map((statement) => statement.trim()).filter(Boolean);

      for (const statement of statements) {
        await connection.query(statement);
      }

      if (file === '003_separate_catalog_tables.sql') {
        await migrateLegacyCollections(connection);
      }

      await connection.execute(
        'INSERT INTO schema_migrations (migration_name) VALUES (?)',
        [file],
      );
      console.log(`Applied migration ${file}`);
    }
  } finally {
    connection.release();
    await pool.end();
  }
}

runMigrations().catch((error) => {
  console.error('Database migration failed:', error);
  process.exitCode = 1;
});
