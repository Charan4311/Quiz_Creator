const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');

const submitAttempt = async (req, res) => {
  try {
    const { quizId, answers, timeTaken } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    // Calculate score
    let score = 0;
    const results = quiz.questions.map((q, i) => {
      const userAnswer = (answers[i] || '').trim().toLowerCase();
      const correctAnswer = q.answer.trim().toLowerCase();
      const isCorrect = userAnswer === correctAnswer;
      if (isCorrect) score++;
      return {
        question: q.question,
        type: q.type,
        options: q.options,
        userAnswer: answers[i] || '',
        correctAnswer: q.answer,
        explanation: q.explanation,
        isCorrect,
      };
    });

    const attempt = await Attempt.create({
      userId: req.user._id,
      quizId,
      answers,
      score,
      totalQuestions: quiz.questions.length,
      timeTaken: timeTaken || 0,
    });

    res.status(201).json({
      message: 'Attempt submitted',
      attemptId: attempt._id,
      score,
      totalQuestions: quiz.questions.length,
      percentage: Math.round((score / quiz.questions.length) * 100),
      results,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAttemptById = async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id)
      .populate('quizId', 'title difficulty questions')
      .populate('userId', 'name email');

    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

    if (attempt.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Rebuild results
    const results = attempt.quizId.questions.map((q, i) => {
      const userAnswer = (attempt.answers[i] || '').trim().toLowerCase();
      const correctAnswer = q.answer.trim().toLowerCase();
      return {
        question: q.question,
        type: q.type,
        options: q.options,
        userAnswer: attempt.answers[i] || '',
        correctAnswer: q.answer,
        explanation: q.explanation,
        isCorrect: userAnswer === correctAnswer,
      };
    });

    res.json({ attempt, results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const attempts = await Attempt.find({ userId: req.user._id })
      .populate('quizId', 'title difficulty source')
      .sort({ createdAt: -1 });
    res.json({ attempts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitAttempt, getAttemptById, getHistory };
