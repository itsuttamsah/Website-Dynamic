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

const VALID_CONTENT_KEYS = new Set([...PUBLIC_CONTENT_KEYS, ...PRIVATE_CONTENT_KEYS]);

const parseJson = (value) => typeof value === 'string' ? JSON.parse(value) : value;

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
  const [rows] = await pool.execute(
    'SELECT content_key, content_value, is_public FROM site_content ORDER BY content_key',
  );
  const content = {};

  for (const { content_key, content_value, is_public } of rows) {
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
