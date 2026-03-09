const express = require('express');
const router = express.Router();
const { submitAttempt, getAttemptById, getHistory } = require('../controllers/attemptController');
const { protect } = require('../middleware/authMiddleware');

router.post('/submit', protect, submitAttempt);
router.get('/history', protect, getHistory);
router.get('/:id', protect, getAttemptById);

module.exports = router;
