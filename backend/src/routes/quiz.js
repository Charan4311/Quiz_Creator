const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  generateQuiz, getMyQuizzes, getPublicQuizzes, getSharedQuizzes,
  getQuizById, deleteQuiz, inviteUsers, removeInvite,
  getLeaderboard, togglePublic, searchUsers,
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'), false);
  },
});

router.post('/generate', protect, upload.single('pdf'), generateQuiz);
router.get('/my-quizzes', protect, getMyQuizzes);
router.get('/public', protect, getPublicQuizzes);
router.get('/shared', protect, getSharedQuizzes);
router.get('/search-users', protect, searchUsers);
router.get('/:id', protect, getQuizById);
router.delete('/:id', protect, deleteQuiz);
router.post('/:id/invite', protect, inviteUsers);
router.delete('/:id/invite/:userId', protect, removeInvite);
router.get('/:id/leaderboard', protect, getLeaderboard);
router.patch('/:id/toggle-public', protect, togglePublic);

module.exports = router;
