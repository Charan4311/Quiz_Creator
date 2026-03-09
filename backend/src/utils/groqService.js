const groq = require('../config/groq');

const generateQuizFromText = async (text, difficulty, count, source = 'prompt') => {
  const systemPrompt = `You are an expert quiz generator. Your job is to create high-quality quiz questions.
You must ALWAYS return a valid JSON array and nothing else — no explanations, no markdown, no code blocks.
Each question object must strictly follow this structure:
{
  "question": "The question text",
  "type": "mcq" | "truefalse" | "short",
  "options": ["Option A", "Option B", "Option C", "Option D"],  (only for mcq)
  "answer": "The correct answer (exact match to one of the options for mcq)",
  "explanation": "Brief explanation of why this is correct"
}
Rules:
- For "mcq": provide exactly 4 options, answer must be one of the options verbatim.
- For "truefalse": no options array needed, answer must be "True" or "False".
- For "short": no options array, answer is a brief keyword/phrase.
- Mix question types: aim for 60% mcq, 20% truefalse, 20% short.
- Make questions appropriate for ${difficulty} difficulty level.
- Ensure questions are clear, unambiguous, and educationally valuable.`;

  const userPrompt = source === 'pdf'
    ? `Generate exactly ${count} quiz questions based on the following content at ${difficulty} difficulty level:\n\n${text.substring(0, 8000)}\n\nReturn ONLY the JSON array.`
    : `Generate exactly ${count} quiz questions about: "${text}" at ${difficulty} difficulty level.\nReturn ONLY the JSON array.`;

  const chatCompletion = await groq.chat.completions.create({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    max_tokens: 4096,
  });

  const responseText = chatCompletion.choices[0]?.message?.content || '[]';

  // Extract JSON array from the response (strip any wrapping text)
  const jsonMatch = responseText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Groq did not return valid JSON. Please try again.');
  }

  let questions;
  try {
    questions = JSON.parse(jsonMatch[0]);
  } catch (e) {
    throw new Error('Failed to parse quiz questions from AI response. Please try again.');
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('No questions were generated. Please try a different topic.');
  }

  // Validate and sanitize each question
  const validated = questions.map((q, i) => {
    if (!q.question || !q.answer) {
      throw new Error(`Question ${i + 1} is missing required fields.`);
    }
    return {
      question: String(q.question).trim(),
      type: ['mcq', 'truefalse', 'short'].includes(q.type) ? q.type : 'mcq',
      options: Array.isArray(q.options) ? q.options.map(String) : [],
      answer: String(q.answer).trim(),
      explanation: String(q.explanation || '').trim(),
    };
  });

  return validated;
};

module.exports = { generateQuizFromText };
