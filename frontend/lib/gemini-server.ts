// Gemini configuration stays on the server.
export function geminiConfig() {
  const key = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite';
  if (!key || process.env.FRAUDX_ENABLE_AI !== 'true' || !/^[a-zA-Z0-9._-]+$/.test(model)) return null;
  return { key, model };
}

// Best-effort masking, not a guarantee of anonymity.
export function redact(text: string) {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted email]')
    .replace(/\b[\w.-]+@[\w.-]+\b/g, '[redacted ID]')
    .replace(/\b(?:\d[ -]?){6,19}\b/g, '[redacted number]')
    .replace(/\b(otp|pin|password|cvv)\s*(?:is|:|=)\s*[^\s,;]+/gi, '$1 [redacted]');
}
