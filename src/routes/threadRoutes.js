const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/authMiddleware');
const { createThread, getAllThreads, getMyThreads, getThreadById, updateThread, deleteThread } = require('../controllers/threadController');

router.post('/', authenticate, createThread);
router.get('/', getAllThreads);
router.get('/my-threads', authenticate, getMyThreads);
router.get('/:id', getThreadById);
router.put('/:id', authenticate, updateThread);
router.delete('/:id', authenticate, deleteThread);

module.exports = router;