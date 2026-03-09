const pdfParse = require('pdf-parse');

const extractTextFromPDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    const text = data.text
      .replace(/\s+/g, ' ')        // collapse whitespace
      .replace(/[^\x20-\x7E\n]/g, '') // remove non-printable chars
      .trim();

    if (!text || text.length < 100) {
      throw new Error('PDF appears to be empty or contains only images. Please use a text-based PDF.');
    }

    return text;
  } catch (error) {
    if (error.message.includes('PDF')) throw error;
    throw new Error('Failed to extract text from PDF. Make sure it is a valid PDF file.');
  }
};

module.exports = { extractTextFromPDF };
