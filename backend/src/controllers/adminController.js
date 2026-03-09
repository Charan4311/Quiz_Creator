const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');

const getStats = async (req, res) => {
  try {
    const [totalUsers, totalQuizzes, totalAttempts, recentUsers, recentQuizzes] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Quiz.countDocuments(),
      Attempt.countDocuments(),
      User.find({ role: 'user' }).sort({ createdAt: -1 }).limit(5).select('name email status createdAt'),
      Quiz.find().sort({ createdAt: -1 }).limit(5).populate('createdBy', 'name').select('title difficulty source createdAt createdBy'),
    ]);

    const suspendedUsers = await User.countDocuments({ status: 'suspended' });

    res.json({
      stats: { totalUsers, totalQuizzes, totalAttempts, suspendedUsers },
      recentUsers,
      recentQuizzes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';

    const query = {
      role: 'user',
      ...(search && { $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ]}),
    };

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(query),
    ]);

    res.json({ users, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be active or suspended.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot modify admin accounts' });

    user.status = status;
    await user.save();

    res.json({ message: `User ${status === 'suspended' ? 'suspended' : 'activated'} successfully`, user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot delete admin accounts' });

    await Promise.all([
      user.deleteOne(),
      Quiz.deleteMany({ createdBy: user._id }),
      Attempt.deleteMany({ userId: user._id }),
    ]);

    res.json({ message: 'User and associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllQuizzes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const { difficulty, source } = req.query;

    const query = {};
    if (difficulty) query.difficulty = difficulty;
    if (source) query.source = source;

    const [quizzes, total] = await Promise.all([
      Quiz.find(query)
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-questions'),
      Quiz.countDocuments(query),
    ]);

    res.json({ quizzes, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const adminDeleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    await Promise.all([
      quiz.deleteOne(),
      Attempt.deleteMany({ quizId: quiz._id }),
    ]);

    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStats, getAllUsers, updateUserStatus, deleteUser, getAllQuizzes, adminDeleteQuiz };
