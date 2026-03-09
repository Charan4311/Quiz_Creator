const express = require('express');
const router = express.Router();
const {
  getStats, getAllUsers, updateUserStatus, deleteUser, getAllQuizzes, adminDeleteQuiz,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/quizzes', getAllQuizzes);
router.delete('/quizzes/:id', adminDeleteQuiz);

module.exports = router;
