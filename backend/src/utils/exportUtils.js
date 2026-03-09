const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');

const generateQuizPDF = (quiz, res) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${quiz.title.replace(/[^a-z0-9]/gi, '_')}.pdf"`);
  doc.pipe(res);

  // Header
  doc.rect(0, 0, doc.page.width, 80).fill('#6c63ff');
  doc.fillColor('white').fontSize(22).font('Helvetica-Bold').text(quiz.title, 50, 25, { align: 'center' });
  doc.fillColor('white').fontSize(11).font('Helvetica').text(
    `Difficulty: ${quiz.difficulty.toUpperCase()}  |  Questions: ${quiz.questions.length}  |  Source: ${quiz.source.toUpperCase()}`,
    50, 54, { align: 'center' }
  );

  doc.moveDown(3);

  // Questions
  quiz.questions.forEach((q, i) => {
    if (doc.y > 700) doc.addPage();

    doc.fillColor('#1a1a2e').fontSize(12).font('Helvetica-Bold')
      .text(`Q${i + 1}. ${q.question}`, { paragraphGap: 4 });

    if (q.type === 'mcq' && q.options.length > 0) {
      const letters = ['A', 'B', 'C', 'D'];
      q.options.forEach((opt, j) => {
        doc.fillColor('#374151').fontSize(11).font('Helvetica')
          .text(`   ${letters[j]}. ${opt}`, { paragraphGap: 2 });
      });
    } else if (q.type === 'truefalse') {
      doc.fillColor('#374151').fontSize(11).font('Helvetica').text('   A. True\n   B. False');
    }
    doc.moveDown(0.5);
  });

  // Answer Key
  doc.addPage();
  doc.rect(0, 0, doc.page.width, 60).fill('#6c63ff');
  doc.fillColor('white').fontSize(18).font('Helvetica-Bold').text('Answer Key', 50, 20, { align: 'center' });
  doc.moveDown(2);

  quiz.questions.forEach((q, i) => {
    if (doc.y > 700) doc.addPage();
    doc.fillColor('#1a1a2e').fontSize(11).font('Helvetica-Bold').text(`Q${i + 1}. `, { continued: true });
    doc.fillColor('#059669').font('Helvetica').text(q.answer);
    if (q.explanation) {
      doc.fillColor('#6b7280').fontSize(10).text(`   Explanation: ${q.explanation}`, { paragraphGap: 6 });
    }
    doc.moveDown(0.3);
  });

  doc.end();
};

const generateQuizCSV = (quiz) => {
  const rows = quiz.questions.map((q, i) => ({
    'Question #': i + 1,
    'Question': q.question,
    'Type': q.type,
    'Option A': q.options[0] || '',
    'Option B': q.options[1] || '',
    'Option C': q.options[2] || '',
    'Option D': q.options[3] || '',
    'Correct Answer': q.answer,
    'Explanation': q.explanation,
  }));

  const parser = new Parser({
    fields: ['Question #', 'Question', 'Type', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer', 'Explanation'],
  });

  return parser.parse(rows);
};

module.exports = { generateQuizPDF, generateQuizCSV };
