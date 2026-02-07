// Presentation generator API route - returns structured slides
import { NextRequest, NextResponse } from 'next/server';
import { tryGenerateContent } from '@/lib/gemini';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const { topic, slideCount = 8, style } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }

    const prompt = `Create a professional presentation on the topic: "${topic}"

Requirements:
- Create exactly ${slideCount} slides
- Style: ${style || 'Professional, modern, and engaging'}

IMPORTANT: Return the response as a valid JSON array of slides. Each slide should have this exact structure:
{
  "slideNumber": number,
  "title": "Slide title",
  "subtitle": "Optional subtitle or empty string",
  "bullets": ["Point 1", "Point 2", "Point 3"],
  "speakerNotes": "Brief notes for the presenter",
  "layout": "title" | "content" | "bullets" | "twoColumn" | "conclusion"
}

Guidelines:
- Slide 1 should have layout "title" with the main topic
- Slide 2 should be an agenda/overview with layout "bullets"
- Middle slides should use "content" or "bullets" or "twoColumn" layouts
- Last slide should be a conclusion/Q&A with layout "conclusion"
- Each bullet point should be concise (under 15 words)
- Include 3-5 bullet points per slide

Return ONLY the JSON array, no markdown code blocks, no explanation. Start with [ and end with ]`;

    const { result } = await tryGenerateContent(prompt);
    const response = await result.response;
    let content = response.text();

    // Clean up the response - remove markdown code blocks if present
    content = content.trim();
    if (content.startsWith('```json')) {
      content = content.slice(7);
    } else if (content.startsWith('```')) {
      content = content.slice(3);
    }
    if (content.endsWith('```')) {
      content = content.slice(0, -3);
    }
    content = content.trim();

    // Parse the JSON
    let slides;
    try {
      slides = JSON.parse(content);
    } catch (parseError) {
      console.error('Failed to parse slides JSON:', content);
      // Fallback: create basic slides from the text
      slides = [
        {
          slideNumber: 1,
          title: topic,
          subtitle: style || 'Professional Presentation',
          bullets: [],
          speakerNotes: 'Welcome and introduce the topic',
          layout: 'title'
        },
        {
          slideNumber: 2,
          title: 'Overview',
          subtitle: '',
          bullets: ['Introduction', 'Key Points', 'Details', 'Conclusion'],
          speakerNotes: 'Outline what will be covered',
          layout: 'bullets'
        },
        {
          slideNumber: 3,
          title: 'Generated Content',
          subtitle: 'AI-generated presentation content',
          bullets: [content.slice(0, 200) + '...'],
          speakerNotes: 'Main content from AI',
          layout: 'content'
        },
        {
          slideNumber: 4,
          title: 'Thank You',
          subtitle: 'Questions & Discussion',
          bullets: [],
          speakerNotes: 'Open for Q&A',
          layout: 'conclusion'
        }
      ];
    }

    return NextResponse.json({
      success: true,
      presentation: {
        topic,
        slideCount: slides.length,
        style: style || 'Professional',
        slides,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Presentation API error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to generate presentation: ${errorMessage}` },
      { status: 500 }
    );
  }
}
