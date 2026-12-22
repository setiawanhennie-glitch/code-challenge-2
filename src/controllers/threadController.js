const pool = require('../config/db');

// POST /api/threads (Auth Required)
const createThread = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ error: 'Title and content are required' });
        }

        const result = await pool.query(
            'INSERT INTO threads (user_id, title, content) VALUES ($1, $2, $3) RETURNING *',
            [req.user.id, title, content]
        );

        res.status(201).json({ message: 'Thread created', thread: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/threads (No Auth)
const getAllThreads = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT t.*, u.username 
            FROM threads t 
            JOIN users u ON t.user_id = u.id 
            ORDER BY t.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/threads/my-threads (Auth Required)
const getMyThreads = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM threads WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/threads/:id (No Auth)
const getThreadById = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT t.*, u.username 
            FROM threads t 
            JOIN users u ON t.user_id = u.id 
            WHERE t.id = $1
        `, [req.params.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Thread not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

// PUT /api/threads/:id (Auth Required - Only Creator)
const updateThread = async (req, res) => {
    try {
        const { title, content } = req.body;
        const threadId = req.params.id;

        // Check if thread exists
        const threadResult = await pool.query('SELECT * FROM threads WHERE id = $1', [threadId]);
        if (threadResult.rows.length === 0) {
            return res.status(404).json({ error: 'Thread not found' });
        }

        // Authorization check
        if (threadResult.rows[0].user_id !== req.user.id) {
            return res.status(403).json({ error: 'You can only update your own threads' });
        }

        const result = await pool.query(
            'UPDATE threads SET title = $1, content = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
            [title || threadResult.rows[0].title, content || threadResult.rows[0].content, threadId]
        );

        res.json({ message: 'Thread updated', thread: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

// DELETE /api/threads/:id (Auth Required - Only Creator)
const deleteThread = async (req, res) => {
    try {
        const threadId = req.params.id;

        const threadResult = await pool.query('SELECT * FROM threads WHERE id = $1', [threadId]);
        if (threadResult.rows.length === 0) {
            return res.status(404).json({ error: 'Thread not found' });
        }

        if (threadResult.rows[0].user_id !== req.user.id) {
            return res.status(403).json({ error: 'You can only delete your own threads' });
        }

        await pool.query('DELETE FROM threads WHERE id = $1', [threadId]);
        res.json({ message: 'Thread deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { createThread, getAllThreads, getMyThreads, getThreadById, updateThread, deleteThread };