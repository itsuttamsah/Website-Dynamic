import '../src/config/loadEnv.js';
import pool from '../src/config/database.js';

const initialContent = {
  rooms: {},
  dining: {},
  events: {},
  gallery: [],
  slider: [],
  videos: [],
};

async function seedDatabase() {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const [key, value] of Object.entries(initialContent)) {
      await connection.execute(
        `INSERT INTO site_content (content_key, content_value, is_public)
         VALUES (?, ?, TRUE)
         ON DUPLICATE KEY UPDATE content_key = VALUES(content_key)`,
        [key, JSON.stringify(value)],
      );
    }

    await connection.commit();
    console.log(`Initialized ${Object.keys(initialContent).length} empty content collections.`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
}

seedDatabase().catch((error) => {
  console.error('Database seeding failed:', error);
  process.exitCode = 1;
});
