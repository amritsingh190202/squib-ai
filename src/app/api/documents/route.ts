// Document generator API route
import { NextRequest, NextResponse } from 'next/server';
import { getModel } from '@/lib/gemini';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const { type, topic, length = 'medium' } = await request.json();
    
    if (!topic) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }
    
    if (!type || !['report', 'notes', 'summary', 'outline'].includes(type)) {
      return NextResponse.json(
        { error: 'Valid document type is required (report, notes, summary, outline)' },
        { status: 400 }
      );
    }
    
    const model = getModel();
    
    const lengthGuide: Record<string, string> = {
      short: '300-500 words',
      medium: '700-1000 words',
      long: '1500-2000 words',
    };
    
    const typeInstructions: Record<string, string> = {
      report: `Create a formal, well-structured report with:
        - Executive Summary
        - Introduction
        - Main body with clear sections
        - Analysis/Findings
        - Conclusions
        - Recommendations (if applicable)`,
      notes: `Create organized study notes with:
        - Key concepts and definitions
        - Important points and takeaways
        - Examples and explanations
        - Quick reference summary`,
      summary: `Create a concise summary with:
        - Overview of the main topic
        - Key points and highlights
        - Important details
        - Brief conclusion`,
      outline: `Create a detailed outline with:
        - Main topics with Roman numerals
        - Subtopics with letters
        - Supporting points with numbers
        - Brief descriptions for each point`,
    };
    
    const prompt = `Create a ${type} on the topic: "${topic}"

Requirements:
- Length: approximately ${lengthGuide[length]}
- ${typeInstructions[type]}
- Use clear markdown formatting
- Make it informative and well-organized
- Include relevant details and examples

Generate the ${type} now:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const content = response.text();
    
    return NextResponse.json({
      success: true,
      document: {
        type,
        topic,
        length,
        content,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Document API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate document' },
      { status: 500 }
    );
  }
}
