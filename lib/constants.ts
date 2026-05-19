export const answerLanguages = [
  "English",
  "Hindi",
  "Gujarati",
  "Sanskrit",
  "Sinhala",
  "Spanish",
  "French",
  "German",
  "Tamil",
  "Telugu",
  "Marathi",
  "Bengali",
  "Custom"
] as const;

export const answerStyles = [
  "Simple explanation",
  "Detailed explanation",
  "Youth-friendly explanation",
  "Scholar-style explanation"
] as const;

export const statusLabels: Record<string, string> = {
  uploaded: "Uploaded",
  extracting: "Extracting text",
  normalizing: "Detecting language and OCR",
  indexing: "Creating knowledge index",
  ready: "Ready to ask questions",
  failed: "Failed",
  quarantined: "Quarantined"
};
