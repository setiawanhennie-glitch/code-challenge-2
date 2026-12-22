const pool = require('../config/db');

const create = async (userId, { title, content }) => {
    const result = await pool.query(
        `INSERT INTO threads (user_id, title, content)
         VALUES ($1, $2, $3) RETURNING *`,
        [userId, title, content]
    );
    return result.rows[0];
};

const findAll = async () => {
    const result = await pool.query(
        `SELECT t.*, u.username
         FROM threads t
         JOIN users u ON t.user_id = u.id
         ORDER BY t.created_at DESC`
    );
    return result.rows;
};

const findByUserId = async (userId) => {
    const result = await pool.query(
        'SELECT * FROM threads WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
    );
    return result.rows;
};

const findById = async (id) => {
    const result = await pool.query(
        `SELECT t.*, u.username
         FROM threads t
         JOIN users u ON t.user_id = u.id
         WHERE t.id = $1`,
        [id]
    );
    return result.rows[0] || null;
};

const update = async (id, { title, content }) => {
    const result = await pool.query(
        `UPDATE threads
         SET title = $1, content = $2, updated_at = CURRENT_TIMESTAMP
         WHERE id = $3 RETURNING *`,
        [title, content, id]
    );
    return result.rows[0];
};

const remove = async (id) => {
    const result = await pool.query('DELETE FROM threads WHERE id = $1 RETURNING id', [id]);
    return result.rowCount > 0;
};

module.exports = { create, findAll, findByUserId, findById, update, remove };