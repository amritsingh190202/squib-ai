// Gemini AI service with automatic model fallback and retry logic
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

// Available models in order of preference (verified available as of Feb 2026)
const MODELS_TO_TRY = [
  'gemini-2.5-flash',           // Latest flash model
  'gemini-2.0-flash',           // Stable flash model
  'gemini-2.0-flash-lite',      // Lite version (less rate limited)
  'gemini-flash-latest',        // Latest flash alias
  'gemini-flash-lite-latest',   // Latest lite alias
  'gemini-2.5-pro',             // Pro model (may have different quota)
  'gemini-pro-latest',          // Pro alias
];

// Max retries per model
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 2000;

// Initialize Gemini AI
function getGenAI() {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_GEMINI_API_KEY is not configured');
  }
  return new GoogleGenerativeAI(apiKey);
}

// Get a model instance
export function getModel(modelName?: string): GenerativeModel {
  const genAI = getGenAI();
  return genAI.getGenerativeModel({ model: modelName || MODELS_TO_TRY[0] });
}

// Sleep helper
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Check if error is retryable
function isRetryableError(error: any): boolean {
  const message = error?.message || '';
  const status = error?.status;
  
  // Rate limit - retryable after waiting
  if (status === 429 || message.includes('429') || message.includes('quota') || message.includes('rate')) {
    return true;
  }
  
  // Temporary server errors
  if (status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  
  return false;
}

// Check if should try next model
function shouldTryNextModel(error: any): boolean {
  const message = error?.message || '';
  const status = error?.status;
  
  // Model not found - definitely try next
  if (status === 404 || message.includes('not found')) {
    return true;
  }
  
  // Permission/auth issues might be model-specific
  if (status === 403) {
    return true;
  }
  
  // Rate limit on this specific model - try next
  if (status === 429) {
    return true;
  }
  
  return false;
}

// Extract retry delay from error message
function getRetryDelay(error: any): number {
  const message = error?.message || '';
  const match = message.match(/retry in (\d+)/i);
  if (match) {
    const seconds = parseInt(match[1]);
    if (seconds > 0 && seconds < 120) {
      return (seconds + 1) * 1000;
    }
  }
  return RETRY_DELAY_MS;
}

// Try to generate content with automatic model fallback and retries
export async function tryGenerateContent(
  prompt: string,
  options?: { streaming?: boolean }
): Promise<{ model: string; result: any }> {
  const genAI = getGenAI();
  const errors: string[] = [];

  for (const modelName of MODELS_TO_TRY) {
    let lastError: any = null;
    
    for (let retry = 0; retry < MAX_RETRIES; retry++) {
      try {
        console.log(`Trying model: ${modelName} (attempt ${retry + 1}/${MAX_RETRIES})`);
        const model = genAI.getGenerativeModel({ model: modelName });
        
        if (options?.streaming) {
          const result = await model.generateContentStream(prompt);
          console.log(`Success with model: ${modelName}`);
          return { model: modelName, result };
        } else {
          const result = await model.generateContent(prompt);
          console.log(`Success with model: ${modelName}`);
          return { model: modelName, result };
        }
      } catch (error: any) {
        lastError = error;
        const errorMsg = `${modelName}: ${error?.message || 'Unknown error'}`;
        console.log(`Error - ${errorMsg}`);
        errors.push(errorMsg);
        
        // If model not found, skip retries and go to next model
        if (shouldTryNextModel(error) && !isRetryableError(error)) {
          break;
        }
        
        // If retryable, wait and retry same model
        if (isRetryableError(error) && retry < MAX_RETRIES - 1) {
          const delay = getRetryDelay(error);
          console.log(`Waiting ${delay}ms before retry...`);
          await sleep(delay);
          continue;
        }
        
        // Otherwise try next model
        if (shouldTryNextModel(error)) {
          break;
        }
      }
    }
    
    // Log that we're moving to next model
    console.log(`Model ${modelName} failed after retries, trying next model...`);
  }

  // All models failed
  const errorSummary = errors.slice(-3).join('; ');
  throw new Error(`All AI models failed. Recent errors: ${errorSummary}`);
}

// Generate content with streaming and automatic fallback
export async function* streamGenerateContent(
  prompt: string,
  systemPrompt?: string
): AsyncGenerator<string, void, unknown> {
  const fullPrompt = systemPrompt
    ? `${systemPrompt}\n\nUser: ${prompt}`
    : prompt;

  const { result } = await tryGenerateContent(fullPrompt, { streaming: true });

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) {
      yield text;
    }
  }
}

// Generate content (non-streaming) with fallback
export async function generateContent(
  prompt: string,
  systemPrompt?: string
): Promise<string> {
  const fullPrompt = systemPrompt
    ? `${systemPrompt}\n\nUser: ${prompt}`
    : prompt;

  const { result } = await tryGenerateContent(fullPrompt);
  const response = await result.response;
  return response.text();
}

// RAG-based Q&A with document context
export async function queryWithDocuments(
  query: string,
  documentChunks: string[],
  systemPrompt?: string
): Promise<string> {
  const context = documentChunks.join('\n\n---\n\n');

  const ragPrompt = `${systemPrompt || 'You are Squib AI, an intelligent document assistant. Answer questions based ONLY on the provided document context. If the answer is not found in the context, say "I could not find this information in the uploaded documents."'}

Document Context:
${context}

User Question: ${query}

Please provide a helpful and accurate answer based solely on the document context above.`;

  return generateContent(ragPrompt);
}

// Stream RAG response
export async function* streamQueryWithDocuments(
  query: string,
  documentChunks: string[],
  systemPrompt?: string
): AsyncGenerator<string, void, unknown> {
  const context = documentChunks.join('\n\n---\n\n');

  const ragPrompt = `${systemPrompt || 'You are Squib AI, an intelligent document assistant. Answer questions based ONLY on the provided document context. If the answer is not found in the context, say "I could not find this information in the uploaded documents."'}

Document Context:
${context}

User Question: ${query}

Please provide a helpful and accurate answer based solely on the document context above.`;

  yield* streamGenerateContent(ragPrompt);
}

// Generate presentation outline
export async function generatePresentation(
  topic: string,
  slideCount: number = 8,
  style?: string
): Promise<string> {
  const prompt = `Create a professional presentation outline on the topic: "${topic}"

Requirements:
- Create exactly ${slideCount} slides
- Style: ${style || 'Professional and engaging'}
- For each slide include:
  1. Slide number and title
  2. 3-5 bullet points of content
  3. Optional speaker notes

Format your response as a clear, structured outline that can be easily converted to a presentation.`;

  return generateContent(prompt);
}

// Generate document
export async function generateDocument(
  type: 'report' | 'notes' | 'summary' | 'outline',
  topic: string,
  length: 'short' | 'medium' | 'long' = 'medium'
): Promise<string> {
  const lengthGuide = {
    short: '300-500 words',
    medium: '700-1000 words',
    long: '1500-2000 words',
  };

  const typeInstructions = {
    report: 'Create a formal, well-structured report with an executive summary, main sections, and conclusions.',
    notes: 'Create organized study notes with key points, definitions, and important takeaways.',
    summary: 'Create a concise summary highlighting the most important aspects.',
    outline: 'Create a detailed outline with main topics, subtopics, and key points.',
  };

  const prompt = `Create a ${type} on the topic: "${topic}"

Requirements:
- Length: approximately ${lengthGuide[length]}
- ${typeInstructions[type]}
- Use clear headings and formatting
- Include relevant details and examples where appropriate

Generate the ${type} now:`;

  return generateContent(prompt);
}
