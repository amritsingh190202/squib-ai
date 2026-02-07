// AI Pod API route for document Q&A with model fallback
import { NextRequest } from 'next/server';
import { tryGenerateContent } from '@/lib/gemini';

export const runtime = 'nodejs';

interface HistoryMessage {
  role: string;
  content: string;
}

const SYSTEM_PROMPT = `You are Squib AI's Document Assistant. Your role is to answer questions based ONLY on the provided document context.

Important rules:
1. Only use information from the provided documents
2. If you cannot find the answer in the documents, clearly state that
3. Quote relevant passages when appropriate
4. Be precise and helpful
5. Use markdown formatting for clarity`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, documentChunks, history = [] } = body;

    if (!query) {
      return new Response(JSON.stringify({ error: 'Query is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!documentChunks || !Array.isArray(documentChunks) || documentChunks.length === 0) {
      return new Response(JSON.stringify({ error: 'No documents provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Filter out any invalid chunks
    const validChunks = documentChunks.filter(
      (chunk: unknown) => typeof chunk === 'string' && chunk.trim().length > 0
    );

    if (validChunks.length === 0) {
      return new Response(JSON.stringify({ error: 'No valid document content found' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Limit context size to avoid token limits (keep to ~30k chars)
    let context = '';
    for (const chunk of validChunks) {
      if (context.length + chunk.length > 30000) {
        break;
      }
      context += chunk + '\n\n---\n\n';
    }

    // Build conversation history safely
    let conversationHistory = '';
    if (Array.isArray(history) && history.length > 0) {
      const validHistory = history
        .filter((msg): msg is HistoryMessage => 
          typeof msg === 'object' && 
          msg !== null && 
          typeof (msg as HistoryMessage).role === 'string' && 
          typeof (msg as HistoryMessage).content === 'string'
        )
        .slice(-5);
      
      if (validHistory.length > 0) {
        conversationHistory = validHistory
          .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
          .join('\n\n');
      }
    }

    const fullPrompt = `${SYSTEM_PROMPT}

Document Context:
${context}

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n\n` : ''}User Question: ${query}

Please provide a helpful answer based on the document context:`;

    // Use tryGenerateContent with model fallback and streaming
    const response = await tryGenerateContent(fullPrompt, { streaming: true });

    if (!response || !response.result) {
      return new Response(
        JSON.stringify({ error: 'Failed to generate response. Please try again.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Destructure to get the result which contains the stream
    const { result } = response;

    // Stream response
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
        } catch (streamError) {
          console.error('Stream error:', streamError);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`)
          );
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
  } catch (error) {
    console.error('AI Pod API error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Failed to generate response' 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
