import pool from '../config/database.js';

const PUBLIC_CONTENT_KEYS = new Set([
  'rooms',
  'dining',
  'events',
  'footerSettings',
  'gallery',
  'notices',
  'roomsHero',
  'diningHero',
  'eventsHero',
  'galleryHero',
  'customAlbums',
  'videosHero',
  'contactHero',
  'heroHighlightWords',
  'bookingSuccessTitle',
  'diningSignatureFeatures',
  'diningRatingTagline',
  'locationSettings',
  'companyDetails',
  'homeContent',
  'homeFeatures',
  'homeSections',
  'legalContent',
  'slider',
  'promoBanners',
  'headerSettings',
  'siteIdentity',
  'footerContent',
  'menuLinks',
  'videos',
]);

const PRIVATE_CONTENT_KEYS = new Set([
  'adminUser',
  'adminSettings',
  'adminActivity',
  'bookingEmailTemplates',
  'emailSettings',
]);

const COLLECTION_TABLES = Object.freeze({
  rooms: 'hotel_rooms',
  dining: 'restaurant_venues',
  events: 'event_venues',
});

const VALID_CONTENT_KEYS = new Set([...PUBLIC_CONTENT_KEYS, ...PRIVATE_CONTENT_KEYS]);

const parseJson = (value) => typeof value === 'string' ? JSON.parse(value) : value;

function getCollectionTable(collection) {
  if (!Object.prototype.hasOwnProperty.call(COLLECTION_TABLES, collection)) {
    const error = new Error('Unsupported content collection.');
    error.status = 404;
    throw error;
  }
  return COLLECTION_TABLES[collection];
}

function validateCollectionRecord(slug, record) {
  if (typeof slug !== 'string' || !slug.trim() || slug.length > 255) {
    const error = new Error('A valid content slug is required.');
    error.status = 400;
    throw error;
  }
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    const error = new Error('Content record must be a JSON object.');
    error.status = 400;
    throw error;
  }
}

async function readCollection(collection) {
  const table = getCollectionTable(collection);
  const [rows] = await pool.query(
    `SELECT slug, record_data FROM ${table} ORDER BY created_at, slug`,
  );
  return Object.fromEntries(rows.map(({ slug, record_data }) => [slug, parseJson(record_data)]));
}

async function replaceCollection(connection, collection, value) {
  const table = getCollectionTable(collection);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    const error = new Error(`The "${collection}" collection must be a JSON object.`);
    error.status = 400;
    throw error;
  }

  const entries = Object.entries(value);
  for (const [slug, record] of entries) {
    validateCollectionRecord(slug, record);
    await connection.execute(
      `INSERT INTO ${table} (slug, record_data)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE
         record_data = VALUES(record_data),
         updated_at = CURRENT_TIMESTAMP`,
      [slug, JSON.stringify(record)],
    );
  }

  if (entries.length === 0) {
    await connection.execute(`DELETE FROM ${table}`);
  } else {
    const placeholders = entries.map(() => '?').join(', ');
    await connection.execute(
      `DELETE FROM ${table} WHERE slug NOT IN (${placeholders})`,
      entries.map(([slug]) => slug),
    );
  }
}

const upsertRows = async (connection, table, rows) => {
  for (const row of rows) {
    await connection.execute(
      `INSERT INTO ${table} (id, status, record_data, created_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         record_data = VALUES(record_data)`,
      [
        String(row.id),
        row.status || (table === 'bookings' ? 'pending' : 'unread'),
        JSON.stringify(row),
        row.createdAt ? new Date(row.createdAt) : new Date(),
      ],
    );
  }
};

const getRows = async (table) => {
  const [rows] = await pool.query(
    `SELECT record_data FROM ${table} ORDER BY created_at DESC`,
  );
  return rows.map(({ record_data }) => parseJson(record_data));
};

export async function getContent({ includePrivate = false } = {}) {
  const [rows, rooms, dining, events] = await Promise.all([
    pool.execute('SELECT content_key, content_value, is_public FROM site_content ORDER BY content_key'),
    readCollection('rooms'),
    readCollection('dining'),
    readCollection('events'),
  ]);
  const content = { rooms, dining, events };

  for (const { content_key, content_value, is_public } of rows[0]) {
    if (Object.prototype.hasOwnProperty.call(COLLECTION_TABLES, content_key)) continue;
    if (!includePrivate && (!is_public || !PUBLIC_CONTENT_KEYS.has(content_key))) continue;
    content[content_key] = parseJson(content_value);
  }

  if (includePrivate) {
    content.bookings = await getRows('bookings');
    content.messages = await getRows('messages');
  }

  return content;
}

export async function saveContent(content) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const [key, value] of Object.entries(content)) {
      if (key === 'bookings' || key === 'messages') {
        if (Array.isArray(value)) {
          const records = key === 'bookings'
            ? value.map((booking) => {
              const record = { ...booking };
              delete record.idImage;
              return record;
            })
            : value;
          await upsertRows(connection, key, records);
        }
        continue;
      }

      if (!VALID_CONTENT_KEYS.has(key)) {
        const error = new Error(`Unsupported content key: ${key}`);
        error.status = 400;
        throw error;
      }

      if (Object.prototype.hasOwnProperty.call(COLLECTION_TABLES, key)) {
        await replaceCollection(connection, key, value);
        continue;
      }

      const isPrivate = PRIVATE_CONTENT_KEYS.has(key);
      await connection.execute(
        `INSERT INTO site_content (content_key, content_value, is_public)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE
           content_value = VALUES(content_value),
           is_public = VALUES(is_public)`,
        [key, JSON.stringify(value), !isPrivate],
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function createCollectionRecord(collection, slug, record) {
  const table = getCollectionTable(collection);
  validateCollectionRecord(slug, record);
  try {
    await pool.execute(
      `INSERT INTO ${table} (slug, record_data) VALUES (?, ?)`,
      [slug, JSON.stringify(record)],
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      const conflict = new Error('An item with this slug already exists.');
      conflict.status = 409;
      throw conflict;
    }
    throw error;
  }
}

export async function updateCollectionRecord(collection, slug, record) {
  const table = getCollectionTable(collection);
  validateCollectionRecord(slug, record);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT slug FROM ${table} WHERE slug = ? FOR UPDATE`,
      [slug],
    );
    if (rows.length === 0) {
      await connection.rollback();
      return false;
    }

    await connection.execute(
      `UPDATE ${table}
       SET record_data = ?, updated_at = CURRENT_TIMESTAMP
       WHERE slug = ?`,
      [JSON.stringify(record), slug],
    );
    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteCollectionRecord(collection, slug) {
  const table = getCollectionTable(collection);
  if (typeof slug !== 'string' || !slug.trim() || slug.length > 255) {
    const error = new Error('A valid content slug is required.');
    error.status = 400;
    throw error;
  }
  const [result] = await pool.execute(
    `DELETE FROM ${table} WHERE slug = ?`,
    [slug],
  );
  return result.affectedRows > 0;
}

export async function addSentEmail(email) {
  const [result] = await pool.execute(
    `INSERT INTO sent_emails (recipient, subject, body, type, status, sent_at)
     VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [email.to, email.subject, email.body, email.type || 'Manual', email.status || 'Sent'],
  );
  return result.insertId;
}

export async function getSentEmails() {
  const [rows] = await pool.query(
    `SELECT id, recipient AS \`to\`, subject, body, type, status, sent_at AS sentAt
     FROM sent_emails ORDER BY sent_at DESC`,
  );
  return rows;
}

export async function deleteAllDemoData() {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await connection.query('DELETE FROM bookings');
    await connection.query('DELETE FROM messages');
    await connection.query('DELETE FROM sent_emails');
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
