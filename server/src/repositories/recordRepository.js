import pool from '../config/database.js';

const TABLES = new Set(['bookings', 'messages']);

const parseRecord = (value) => typeof value === 'string' ? JSON.parse(value) : value;

function assertTable(table) {
  if (!TABLES.has(table)) {
    throw new Error('Unsupported record table.');
  }
}

export async function listRecords(table) {
  assertTable(table);
  const [rows] = await pool.query(`SELECT record_data FROM ${table} ORDER BY created_at DESC`);
  return rows.map(({ record_data }) => parseRecord(record_data));
}

export async function createRecord(table, record) {
  assertTable(table);
  const defaultStatus = table === 'bookings' ? 'pending' : 'unread';
  const createdAt = record.createdAt ? new Date(record.createdAt) : new Date();
  await pool.execute(
    `INSERT INTO ${table} (id, status, record_data, created_at)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE record_data = VALUES(record_data)`,
    [String(record.id), record.status || defaultStatus, JSON.stringify(record), createdAt],
  );
}

export async function changeRecord(table, id, updates) {
  assertTable(table);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT record_data FROM ${table} WHERE id = ? FOR UPDATE`,
      [String(id)],
    );

    if (rows.length === 0) {
      await connection.rollback();
      return null;
    }

    const record = { ...parseRecord(rows[0].record_data), ...updates };
    await connection.execute(
      `UPDATE ${table} SET status = ?, record_data = ? WHERE id = ?`,
      [record.status, JSON.stringify(record), String(id)],
    );
    await connection.commit();
    return record;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function removeRecord(table, id) {
  assertTable(table);
  const [result] = await pool.execute(`DELETE FROM ${table} WHERE id = ?`, [String(id)]);
  return result.affectedRows > 0;
}

