const fs = require("fs");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const extractTextFromBuffer = async (
  fileBuffer,
  mimetype
) => {
  // PDF
  if (mimetype === "application/pdf") {
    const pdfData = await pdfParse(fileBuffer);
    return pdfData.text;
  }

  // DOCX
  if (
    mimetype ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({
      buffer: fileBuffer,
    });
    return result.value;
  }

  throw new Error("Unsupported file type");
};

const extractTextFromFile = async (file) => {
  const fileBuffer = fs.readFileSync(file.path);
  return extractTextFromBuffer(
    fileBuffer,
    file.mimetype
  );
};

module.exports = {
  extractTextFromFile,
  extractTextFromBuffer,
};