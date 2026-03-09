const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: {
    type: String,
    enum: ['mcq', 'truefalse', 'short'],
    default: 'mcq',
  },
  options: [{ type: String }],
  answer: { type: String, required: true },
  explanation: { type: String, default: '' },
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  source: {
    type: String,
    enum: ['prompt', 'pdf'],
    required: true,
  },
  sourceContent: {
    type: String,
    default: '',
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  questions: [questionSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  invitedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  accessCode: {
    type: String,
    default: null,
  },
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
