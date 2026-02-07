// Chat API route with streaming support and model fallback
import { NextRequest } from 'next/server';
import { tryGenerateContent } from '@/lib/gemini';

export const runtime = 'nodejs';

const SYSTEM_PROMPT = `You are Squib AI, a highly intelligent and helpful AI assistant. You provide clear, accurate, and engaging responses. You can help with:
- General questions and conversations
- Writing and editing
- Analysis and research
- Creative tasks
- Problem solving

Be concise but thorough. Use markdown formatting when helpful.`;

export async function POST(request: NextRequest) {
  try {
    const { message, history = [] } = await request.json();

    if (!message) {
      return new Response(JSON.stringify({ error: 'Message is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check if API key exists
    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      return new Response(JSON.stringify({
        error: 'API key not configured. Please add GOOGLE_GEMINI_API_KEY to .env.local'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Build conversation context
    const conversationHistory = history
      .map((msg: { role: string; content: string }) =>
        `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
      )
      .join('\n\n');

    const fullPrompt = `${SYSTEM_PROMPT}

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n\n` : ''}User: ${message}`;

    // Try to generate content with automatic model fallback
    const { model: usedModel, result } = await tryGenerateContent(fullPrompt, { streaming: true });
    console.log(`Using model: ${usedModel}`);

    // Create a readable stream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (streamError: unknown) {
          const errorMessage = streamError instanceof Error ? streamError.message : 'Stream error';
          console.error('Stream error:', errorMessage);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ 
            error: 'Stream interrupted. Please try again.' 
          })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: unknown) {
    console.error('Chat API error:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Check for quota/rate limit errors
    if (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('Too Many Requests')) {
      return new Response(
        JSON.stringify({ 
          error: 'All models are rate limited. Please wait a minute and try again, or use a new API key from https://aistudio.google.com/apikey' 
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check for invalid API key
    if (errorMessage.includes('API_KEY') || errorMessage.includes('401') || errorMessage.includes('403')) {
      return new Response(
        JSON.stringify({ error: 'Invalid API key. Please check your GOOGLE_GEMINI_API_KEY in .env.local' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check for model not found
    if (errorMessage.includes('404') || errorMessage.includes('not found')) {
      return new Response(
        JSON.stringify({ error: 'No available AI models. Please try again later.' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Failed to generate response. Please try again.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
