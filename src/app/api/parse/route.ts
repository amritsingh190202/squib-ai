// File parsing API route for AI Pod
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Parse text from uploaded file
async function parseFile(file: File): Promise<string> {
  const fileName = file.name.toLowerCase();
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Check for empty file
    if (arrayBuffer.byteLength === 0) {
      throw new Error('File is empty');
    }
    
    const buffer = Buffer.from(arrayBuffer);

    if (fileName.endsWith('.txt')) {
      return buffer.toString('utf-8');
    }

    if (fileName.endsWith('.pdf')) {
      try {
        // Use the PDFParse class from pdf-parse
        const { PDFParse } = await import('pdf-parse');
        // Create parser with data buffer
        const parser = new PDFParse({ 
          data: new Uint8Array(buffer),
          verbosity: 0  // Quiet mode
        });
        const textResult = await parser.getText();
        
        // Combine all page texts
        let fullText = '';
        for (const page of textResult.pages) {
          fullText += page.text + '\n\n';
        }
        
        // Cleanup
        await parser.destroy();
        
        return fullText.trim() || '';
      } catch (pdfError) {
        console.error('PDF parsing error:', pdfError);
        throw new Error('Failed to parse PDF. The file may be corrupted or password-protected.');
      }
    }

    if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      try {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        return result.value || '';
      } catch (docError) {
        console.error('DOCX parsing error:', docError);
        throw new Error('Failed to parse Word document. The file may be corrupted.');
      }
    }

    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      try {
        const XLSX = await import('xlsx');
        const workbook = XLSX.read(buffer, { type: 'buffer' });

        let text = '';
        for (const sheetName of workbook.SheetNames) {
          const sheet = workbook.Sheets[sheetName];
          if (sheet) {
            text += `\n--- Sheet: ${sheetName} ---\n`;
            text += XLSX.utils.sheet_to_txt(sheet);
          }
        }
        return text || '';
      } catch (xlsxError) {
        console.error('Excel parsing error:', xlsxError);
        throw new Error('Failed to parse Excel file. The file may be corrupted.');
      }
    }

    // Fallback: try to read as text
    return buffer.toString('utf-8');
  } catch (error) {
    console.error('File parsing error:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Failed to parse file: ${fileName}`);
  }
}

// Chunk text for RAG - with safety checks
function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
  // Safety checks
  if (!text || typeof text !== 'string') {
    return [];
  }

  // Clean the text
  const cleanedText = text.replace(/\s+/g, ' ').trim();
  
  if (cleanedText.length === 0) {
    return [];
  }

  // For very short text, return as single chunk
  if (cleanedText.length <= chunkSize) {
    return [cleanedText];
  }

  const chunks: string[] = [];
  let start = 0;
  const maxIterations = Math.ceil(cleanedText.length / (chunkSize - overlap)) + 10; // Safety limit
  let iterations = 0;

  while (start < cleanedText.length && iterations < maxIterations) {
    iterations++;
    
    const end = Math.min(start + chunkSize, cleanedText.length);

    // Try to break at sentence or paragraph boundary
    let breakPoint = end;
    if (end < cleanedText.length) {
      // Look for natural break points
      const searchStart = Math.max(start + Math.floor(chunkSize / 2), start);
      const searchText = cleanedText.slice(searchStart, end);
      
      const lastPeriod = searchText.lastIndexOf('.');
      const lastNewline = searchText.lastIndexOf('\n');
      const lastQuestion = searchText.lastIndexOf('?');
      const lastExclaim = searchText.lastIndexOf('!');
      
      const lastBreak = Math.max(lastPeriod, lastNewline, lastQuestion, lastExclaim);
      
      if (lastBreak > 0) {
        breakPoint = searchStart + lastBreak + 1;
      }
    }

    const chunk = cleanedText.slice(start, breakPoint).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }
    
    // Move start forward, accounting for overlap
    const nextStart = breakPoint - overlap;
    
    // Prevent infinite loop - ensure we always move forward
    if (nextStart <= start) {
      start = breakPoint;
    } else {
      start = nextStart;
    }
    
    // Safety break if we've gone past the text
    if (start >= cleanedText.length) {
      break;
    }
  }

  return chunks;
}

export async function POST(request: NextRequest) {
  try {
    let formData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: 'Invalid form data. Please try uploading the file again.' },
        { status: 400 }
      );
    }

    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file
    if (!file.name) {
      return NextResponse.json(
        { error: 'Invalid file: missing filename' },
        { status: 400 }
      );
    }

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit' },
        { status: 400 }
      );
    }

    // Check for empty files
    if (file.size === 0) {
      return NextResponse.json(
        { error: 'File is empty' },
        { status: 400 }
      );
    }

    // Validate file extension
    const validExtensions = ['.pdf', '.docx', '.doc', '.xlsx', '.xls', '.txt'];
    const fileName = file.name.toLowerCase();
    const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
    
    if (!hasValidExtension) {
      return NextResponse.json(
        { error: `Unsupported file type. Supported formats: ${validExtensions.join(', ')}` },
        { status: 400 }
      );
    }

    // Parse file content
    let content: string;
    try {
      content = await parseFile(file);
    } catch (parseError) {
      console.error('Parse error:', parseError);
      return NextResponse.json(
        { error: parseError instanceof Error ? parseError.message : 'Failed to parse file' },
        { status: 400 }
      );
    }

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Could not extract text from file. The file may be empty or contain only images.' },
        { status: 400 }
      );
    }

    // Chunk the content with error handling
    let chunks: string[];
    try {
      chunks = chunkText(content);
    } catch {
      // Fallback: return content as single chunk
      chunks = [content.trim().substring(0, 5000)];
    }

    // Ensure chunks array is valid
    if (!Array.isArray(chunks) || chunks.length === 0) {
      chunks = [content.trim().substring(0, 5000)];
    }

    return NextResponse.json({
      success: true,
      file: {
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        content: content.substring(0, 500) + (content.length > 500 ? '...' : ''),
        chunks,
        chunkCount: chunks.length,
      },
    });
  } catch (error) {
    console.error('Parse API error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error 
          ? error.message 
          : 'An unexpected error occurred while processing the file'
      },
      { status: 500 }
    );
  }
}
