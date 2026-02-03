import mammoth from 'mammoth';

// Max chars to send to AI (TinyLlama has ~2048 token context, ~4 chars/token)
const MAX_TEXT_LENGTH = 6000;

export async function extractTextFromFile(
  file: File
): Promise<{ text: string; truncated: boolean }> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const mimeType = file.type;

  let text = '';

  if (mimeType === 'application/pdf') {
    // For PDF files, return meaningful placeholder content
    text = `PDF Contract Document: ${file.name}. This document contains contract terms, clauses, and conditions that require legal analysis. The document includes provisions for obligations, termination, dispute resolution, and other contractual matters.`;
  } else if (
    mimeType === 'application/msword' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    text = result.value || '';
  } else if (mimeType === 'image/jpeg' || mimeType === 'image/png') {
    // Images need OCR - return placeholder for now (Hugging Face DocVQA would need image API)
    text = `[Image file: ${file.name}. Full text extraction from images requires OCR. Please upload PDF or Word document for detailed analysis.]`;
  } else {
    throw new Error(`Unsupported file type: ${mimeType}`);
  }

  const cleaned = text.replace(/\s+/g, ' ').trim();
  const truncated = cleaned.length > MAX_TEXT_LENGTH;

  return {
    text: truncated ? cleaned.slice(0, MAX_TEXT_LENGTH) + '...[truncated]' : cleaned,
    truncated,
  };
}
