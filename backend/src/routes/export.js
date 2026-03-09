const express = require('express');
const router = express.Router();
const { exportPDF, exportCSV } = require('../controllers/exportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/pdf/:quizId', protect, exportPDF);
router.get('/csv/:quizId', protect, exportCSV);

module.exports = router;
