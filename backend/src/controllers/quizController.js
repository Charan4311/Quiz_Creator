const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');
const User = require('../models/User');
const { generateQuizFromText } = require('../utils/groqService');
const { extractTextFromPDF } = require('../utils/pdfExtractor');
const crypto = require('crypto');

const generateQuiz = async (req, res) => {
  try {
    let { topic, difficulty = 'medium', count = 10, title, isPublic, inviteEmails } = req.body;
    count = Math.min(Math.max(parseInt(count) || 10, 3), 30);
    const makePublic = isPublic === 'true' || isPublic === true;

    let sourceText, source, quizTitle;

    if (req.file) {
      source = 'pdf';
      sourceText = await extractTextFromPDF(req.file.buffer);
      quizTitle = title || `PDF Quiz: ${req.file.originalname.replace('.pdf', '')}`;
    } else if (topic) {
      source = 'prompt';
      sourceText = topic;
      quizTitle = title || `Quiz: ${topic}`;
    } else {
      return res.status(400).json({ message: 'Provide a topic or upload a PDF.' });
    }

    const questions = await generateQuizFromText(sourceText, difficulty, count, source);

    // Resolve invited user IDs from emails
    let invitedUsers = [];
    if (inviteEmails) {
      const emails = (typeof inviteEmails === 'string' ? inviteEmails.split(',') : inviteEmails)
        .map(e => e.trim().toLowerCase()).filter(Boolean);
      if (emails.length) {
        const found = await User.find({ email: { $in: emails } }).select('_id');
        invitedUsers = found.map(u => u._id);
      }
    }

    const accessCode = !makePublic && invitedUsers.length > 0
      ? crypto.randomBytes(4).toString('hex').toUpperCase()
      : null;

    const quiz = await Quiz.create({
      title: quizTitle,
      source,
      sourceContent: source === 'prompt' ? topic : req.file.originalname,
      difficulty,
      questions,
      createdBy: req.user._id,
      isPublic: makePublic,
      invitedUsers,
      accessCode,
    });

    const populated = await Quiz.findById(quiz._id).populate('createdBy', 'name email');
    res.status(201).json({ message: 'Quiz generated successfully', quiz: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user._id })
      .select('-questions')
      .populate('invitedUsers', 'name email')
      .sort({ createdAt: -1 });
    res.json({ quizzes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPublicQuizzes = async (req, res) => {
  try {
    const { difficulty, search, page = 1, limit = 20 } = req.query;
    const query = { isPublic: true };
    if (difficulty) query.difficulty = difficulty;
    if (search) query.title = { $regex: search, $options: 'i' };

    const [quizzes, total] = await Promise.all([
      Quiz.find(query)
        .select('-questions')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      Quiz.countDocuments(query),
    ]);

    res.json({ quizzes, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSharedQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ invitedUsers: req.user._id })
      .select('-questions')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ quizzes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('invitedUsers', 'name email');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const userId = req.user._id.toString();
    const isOwner = quiz.createdBy._id.toString() === userId;
    const isAdmin = req.user.role === 'admin';
    const isInvited = quiz.invitedUsers.some(u => u._id.toString() === userId);

    if (!isOwner && !isAdmin && !quiz.isPublic && !isInvited) {
      return res.status(403).json({ message: 'Not authorized to access this quiz' });
    }

    res.json({ quiz, isOwner });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this quiz' });
    }

    await quiz.deleteOne();
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const inviteUsers = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the quiz owner can invite users' });
    }

    const { emails } = req.body;
    if (!emails || !emails.length) return res.status(400).json({ message: 'Provide email(s) to invite' });

    const users = await User.find({ email: { $in: emails.map(e => e.toLowerCase()) } }).select('_id name email');
    if (!users.length) return res.status(404).json({ message: 'No matching users found' });

    const existingIds = quiz.invitedUsers.map(id => id.toString());
    const newUsers = users.filter(u => !existingIds.includes(u._id.toString()));
    quiz.invitedUsers.push(...newUsers.map(u => u._id));
    await quiz.save();

    const updated = await Quiz.findById(quiz._id).populate('invitedUsers', 'name email');
    res.json({ message: `${newUsers.length} user(s) invited`, invitedUsers: updated.invitedUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeInvite = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the quiz owner can manage invites' });
    }

    quiz.invitedUsers = quiz.invitedUsers.filter(u => u.toString() !== req.params.userId);
    await quiz.save();
    res.json({ message: 'User removed from invite list' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).select('title isPublic invitedUsers createdBy');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const userId = req.user._id.toString();
    const isOwner = quiz.createdBy.toString() === userId;
    const isInvited = quiz.invitedUsers.some(u => u.toString() === userId);
    if (!isOwner && !quiz.isPublic && !isInvited && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const attempts = await Attempt.find({ quizId: req.params.id })
      .populate('userId', 'name email')
      .sort({ score: -1, timeTaken: 1 })
      .limit(10);

    const leaderboard = attempts.map((a, i) => ({
      rank: i + 1,
      name: a.userId?.name || 'Unknown',
      email: a.userId?.email,
      score: a.score,
      totalQuestions: a.totalQuestions,
      percentage: Math.round((a.score / a.totalQuestions) * 100),
      timeTaken: a.timeTaken,
      completedAt: a.completedAt,
      isMe: a.userId?._id?.toString() === userId,
    }));

    const myBest = await Attempt.find({ quizId: req.params.id, userId: req.user._id })
      .sort({ score: -1, timeTaken: 1 }).limit(1);

    res.json({ quiz: { title: quiz.title }, leaderboard, myBest: myBest[0] || null });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const togglePublic = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the owner can change quiz visibility' });
    }

    quiz.isPublic = !quiz.isPublic;
    await quiz.save();
    res.json({ message: `Quiz is now ${quiz.isPublic ? 'public' : 'private'}`, isPublic: quiz.isPublic });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ users: [] });

    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
      _id: { $ne: req.user._id },
      status: 'active',
    }).select('name email').limit(8);

    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateQuiz,
  getMyQuizzes,
  getPublicQuizzes,
  getSharedQuizzes,
  getQuizById,
  deleteQuiz,
  inviteUsers,
  removeInvite,
  getLeaderboard,
  togglePublic,
  searchUsers,
};
