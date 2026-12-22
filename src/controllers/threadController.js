const threadModel = require('../models/threadModel');
const { validateCreateThread, validateUpdateThread } = require('../validators/threadValidator');

const createThread = async (req, res, next) => {
    try {
        const validationError = validateCreateThread(req.body);
        if (validationError) {
            return res.status(400).json({ error: validationError });
        }

        const thread = await threadModel.create(req.user.id, req.body);
        res.status(201).json({ message: 'Thread created', thread });
    } catch (error) {
        next(error);
    }
};

const getAllThreads = async (req, res, next) => {
    try {
        const threads = await threadModel.findAll();
        res.json(threads);
    } catch (error) {
        next(error);
    }
};

const getMyThreads = async (req, res, next) => {
    try {
        const threads = await threadModel.findByUserId(req.user.id);
        res.json(threads);
    } catch (error) {
        next(error);
    }
};

const getThreadById = async (req, res, next) => {
    try {
        const thread = await threadModel.findById(req.params.id);
        if (!thread) {
            return res.status(404).json({ error: 'Thread not found' });
        }
        res.json(thread);
    } catch (error) {
        next(error);
    }
};

const updateThread = async (req, res, next) => {
    try {
        const validationError = validateUpdateThread(req.body);
        if (validationError) {
            return res.status(400).json({ error: validationError });
        }

        const existing = await threadModel.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ error: 'Thread not found' });
        }

        // Ownership check: only the creator may update
        if (existing.user_id !== req.user.id) {
            return res.status(403).json({ error: 'You can only update your own threads' });
        }

        const title = req.body.title ?? existing.title;
        const content = req.body.content ?? existing.content;

        const thread = await threadModel.update(req.params.id, { title, content });
        res.json({ message: 'Thread updated', thread });
    } catch (error) {
        next(error);
    }
};

const deleteThread = async (req, res, next) => {
    try {
        const existing = await threadModel.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ error: 'Thread not found' });
        }

        // Ownership check: only the creator may delete
        if (existing.user_id !== req.user.id) {
            return res.status(403).json({ error: 'You can only delete your own threads' });
        }

        await threadModel.remove(req.params.id);
        res.json({ message: 'Thread deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createThread, getAllThreads, getMyThreads, getThreadById, updateThread, deleteThread };