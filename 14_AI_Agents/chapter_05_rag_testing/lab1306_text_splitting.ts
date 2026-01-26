/**
 * Lab 1306: RAG Text Splitting for Test Documents
 *
 * CONCEPT:
 * Text splitting breaks documents into smaller chunks for embedding
 * and retrieval. For test automation, we need smart splitting that
 * preserves test context and semantic meaning.
 *
 * BULLET POINTS:
 * - Chunk size: Balance between context and precision
 * - Overlap: Maintain continuity between chunks
 * - Semantic splitting: Respect document structure
 * - Code-aware splitting: Handle test code properly
 * - Metadata preservation: Keep chunk context
 *
 * EXAMPLES:
 * - Split test specifications by section
 * - Chunk test code by function
 * - Split requirements by feature
 */

// ============================================
// 1. Chunk Types
// ============================================

interface TextChunk {
  id: string;
  content: string;
  metadata: ChunkMetadata;
  startIndex: number;
  endIndex: number;
}

interface ChunkMetadata {
  documentId: string;
  chunkIndex: number;
  totalChunks: number;
  section?: string;
  type?: string;
  [key: string]: any;
}

interface SplitterConfig {
  chunkSize: number;
  chunkOverlap: number;
  separators?: string[];
}

// ============================================
// 2. Base Text Splitter
// ============================================

abstract class TextSplitter {
  protected config: SplitterConfig;

  constructor(config: Partial<SplitterConfig> = {}) {
    this.config = {
      chunkSize: 1000,
      chunkOverlap: 200,
      ...config,
    };
  }

  abstract split(text: string, documentId: string): TextChunk[];

  // Merge small chunks
  protected mergeSmallChunks(chunks: TextChunk[], minSize: number): TextChunk[] {
    const merged: TextChunk[] = [];
    let current: TextChunk | null = null;

    for (const chunk of chunks) {
      if (!current) {
        current = { ...chunk };
      } else if (current.content.length + chunk.content.length < minSize * 2) {
        // Merge with current
        current.content += '\n\n' + chunk.content;
        current.endIndex = chunk.endIndex;
      } else {
        merged.push(current);
        current = { ...chunk };
      }
    }

    if (current) {
      merged.push(current);
    }

    return merged;
  }

  // Add overlap between chunks
  protected addOverlap(chunks: TextChunk[], originalText: string): TextChunk[] {
    if (this.config.chunkOverlap === 0) return chunks;

    return chunks.map((chunk, index) => {
      if (index === 0) return chunk;

      const overlapStart = Math.max(0, chunk.startIndex - this.config.chunkOverlap);
      const overlapText = originalText.substring(overlapStart, chunk.startIndex);

      return {
        ...chunk,
        content: overlapText + chunk.content,
        startIndex: overlapStart,
      };
    });
  }
}

// ============================================
// 3. Character Text Splitter
// ============================================

class CharacterTextSplitter extends TextSplitter {
  split(text: string, documentId: string): TextChunk[] {
    const chunks: TextChunk[] = [];
    let startIndex = 0;
    let chunkIndex = 0;

    while (startIndex < text.length) {
      let endIndex = Math.min(startIndex + this.config.chunkSize, text.length);

      // Try to break at a natural boundary
      if (endIndex < text.length) {
        const breakPoint = this.findBreakPoint(text, startIndex, endIndex);
        if (breakPoint > startIndex) {
          endIndex = breakPoint;
        }
      }

      const content = text.substring(startIndex, endIndex).trim();

      if (content.length > 0) {
        chunks.push({
          id: `${documentId}-chunk-${chunkIndex}`,
          content,
          metadata: {
            documentId,
            chunkIndex,
            totalChunks: 0, // Will be updated
          },
          startIndex,
          endIndex,
        });
        chunkIndex++;
      }

      startIndex = endIndex - this.config.chunkOverlap;
      if (startIndex >= text.length - this.config.chunkOverlap) break;
    }

    // Update total chunks
    chunks.forEach(chunk => {
      chunk.metadata.totalChunks = chunks.length;
    });

    return chunks;
  }

  private findBreakPoint(text: string, start: number, end: number): number {
    // Look for paragraph break
    const paragraphBreak = text.lastIndexOf('\n\n', end);
    if (paragraphBreak > start) return paragraphBreak + 2;

    // Look for sentence break
    const sentenceBreak = text.lastIndexOf('. ', end);
    if (sentenceBreak > start) return sentenceBreak + 2;

    // Look for line break
    const lineBreak = text.lastIndexOf('\n', end);
    if (lineBreak > start) return lineBreak + 1;

    return end;
  }
}

// ============================================
// 4. Recursive Character Splitter
// ============================================

class RecursiveCharacterSplitter extends TextSplitter {
  private separators: string[];

  constructor(config: Partial<SplitterConfig> = {}) {
    super(config);
    this.separators = config.separators || ['\n\n', '\n', '. ', ' ', ''];
  }

  split(text: string, documentId: string): TextChunk[] {
    return this.splitRecursive(text, documentId, this.separators);
  }

  private splitRecursive(
    text: string,
    documentId: string,
    separators: string[]
  ): TextChunk[] {
    const chunks: TextChunk[] = [];

    if (text.length <= this.config.chunkSize) {
      return [{
        id: `${documentId}-chunk-0`,
        content: text,
        metadata: { documentId, chunkIndex: 0, totalChunks: 1 },
        startIndex: 0,
        endIndex: text.length,
      }];
    }

    const separator = separators[0];
    const remainingSeparators = separators.slice(1);

    if (separator === '') {
      // Base case: split by character
      return new CharacterTextSplitter(this.config).split(text, documentId);
    }

    const splits = text.split(separator);
    let currentChunk = '';
    let chunkIndex = 0;
    let startIndex = 0;

    for (const split of splits) {
      const potentialChunk = currentChunk + (currentChunk ? separator : '') + split;

      if (potentialChunk.length <= this.config.chunkSize) {
        currentChunk = potentialChunk;
      } else {
        if (currentChunk) {
          if (currentChunk.length > this.config.chunkSize && remainingSeparators.length > 0) {
            // Recursively split
            const subChunks = this.splitRecursive(currentChunk, documentId, remainingSeparators);
            subChunks.forEach(sc => {
              sc.metadata.chunkIndex = chunkIndex++;
            });
            chunks.push(...subChunks);
          } else {
            chunks.push({
              id: `${documentId}-chunk-${chunkIndex}`,
              content: currentChunk,
              metadata: { documentId, chunkIndex, totalChunks: 0 },
              startIndex,
              endIndex: startIndex + currentChunk.length,
            });
            chunkIndex++;
          }
          startIndex += currentChunk.length + separator.length;
        }
        currentChunk = split;
      }
    }

    // Handle remaining content
    if (currentChunk) {
      chunks.push({
        id: `${documentId}-chunk-${chunkIndex}`,
        content: currentChunk,
        metadata: { documentId, chunkIndex, totalChunks: 0 },
        startIndex,
        endIndex: startIndex + currentChunk.length,
      });
    }

    // Update total chunks
    chunks.forEach(chunk => {
      chunk.metadata.totalChunks = chunks.length;
    });

    return chunks;
  }
}

// ============================================
// 5. Code-Aware Splitter
// ============================================

class CodeAwareSplitter extends TextSplitter {
  split(text: string, documentId: string): TextChunk[] {
    const chunks: TextChunk[] = [];
    let chunkIndex = 0;

    // Split by function/test blocks
    const blocks = this.extractCodeBlocks(text);

    for (const block of blocks) {
      if (block.content.length <= this.config.chunkSize) {
        chunks.push({
          id: `${documentId}-chunk-${chunkIndex}`,
          content: block.content,
          metadata: {
            documentId,
            chunkIndex,
            totalChunks: 0,
            type: block.type,
            section: block.name,
          },
          startIndex: block.startIndex,
          endIndex: block.endIndex,
        });
        chunkIndex++;
      } else {
        // Split large blocks
        const subChunks = new CharacterTextSplitter(this.config).split(
          block.content,
          documentId
        );
        subChunks.forEach(sc => {
          sc.metadata.chunkIndex = chunkIndex++;
          sc.metadata.type = block.type;
          sc.metadata.section = block.name;
        });
        chunks.push(...subChunks);
      }
    }

    // Update total chunks
    chunks.forEach(chunk => {
      chunk.metadata.totalChunks = chunks.length;
    });

    return chunks;
  }

  private extractCodeBlocks(text: string): CodeBlock[] {
    const blocks: CodeBlock[] = [];

    // Match test blocks
    const testRegex = /(test|it|describe)\s*\(\s*['"]([^'"]+)['"]/g;
    let lastEnd = 0;
    let match;

    while ((match = testRegex.exec(text)) !== null) {
      // Add any content before this block
      if (match.index > lastEnd) {
        const beforeContent = text.substring(lastEnd, match.index).trim();
        if (beforeContent) {
          blocks.push({
            type: 'other',
            name: 'preamble',
            content: beforeContent,
            startIndex: lastEnd,
            endIndex: match.index,
          });
        }
      }

      // Find the end of this block
      const blockEnd = this.findBlockEnd(text, match.index);

      blocks.push({
        type: match[1] as 'test' | 'it' | 'describe',
        name: match[2],
        content: text.substring(match.index, blockEnd),
        startIndex: match.index,
        endIndex: blockEnd,
      });

      lastEnd = blockEnd;
    }

    // Add remaining content
    if (lastEnd < text.length) {
      const remaining = text.substring(lastEnd).trim();
      if (remaining) {
        blocks.push({
          type: 'other',
          name: 'epilogue',
          content: remaining,
          startIndex: lastEnd,
          endIndex: text.length,
        });
      }
    }

    return blocks.length > 0 ? blocks : [{
      type: 'other',
      name: 'full',
      content: text,
      startIndex: 0,
      endIndex: text.length,
    }];
  }

  private findBlockEnd(text: string, start: number): number {
    let braceCount = 0;
    let inBlock = false;

    for (let i = start; i < text.length; i++) {
      if (text[i] === '{') {
        braceCount++;
        inBlock = true;
      } else if (text[i] === '}') {
        braceCount--;
        if (inBlock && braceCount === 0) {
          // Find the end of the statement (semicolon or closing paren)
          const nextSemi = text.indexOf(';', i);
          const nextParen = text.indexOf(')', i);
          return Math.min(
            nextSemi > i ? nextSemi + 1 : text.length,
            nextParen > i ? nextParen + 1 : text.length
          );
        }
      }
    }

    return text.length;
  }
}

interface CodeBlock {
  type: 'test' | 'it' | 'describe' | 'other';
  name: string;
  content: string;
  startIndex: number;
  endIndex: number;
}

// ============================================
// 6. Markdown Splitter
// ============================================

class MarkdownSplitter extends TextSplitter {
  split(text: string, documentId: string): TextChunk[] {
    const chunks: TextChunk[] = [];
    let chunkIndex = 0;

    // Split by headers
    const sections = this.splitByHeaders(text);

    for (const section of sections) {
      if (section.content.length <= this.config.chunkSize) {
        chunks.push({
          id: `${documentId}-chunk-${chunkIndex}`,
          content: section.content,
          metadata: {
            documentId,
            chunkIndex,
            totalChunks: 0,
            section: section.header,
            type: 'markdown',
          },
          startIndex: section.startIndex,
          endIndex: section.endIndex,
        });
        chunkIndex++;
      } else {
        // Split large sections
        const subChunks = new RecursiveCharacterSplitter(this.config).split(
          section.content,
          documentId
        );
        subChunks.forEach(sc => {
          sc.metadata.chunkIndex = chunkIndex++;
          sc.metadata.section = section.header;
        });
        chunks.push(...subChunks);
      }
    }

    // Update total chunks
    chunks.forEach(chunk => {
      chunk.metadata.totalChunks = chunks.length;
    });

    return chunks;
  }

  private splitByHeaders(text: string): MarkdownSection[] {
    const sections: MarkdownSection[] = [];
    const headerRegex = /^(#{1,6})\s+(.+)$/gm;

    let lastEnd = 0;
    let lastHeader = 'Introduction';
    let match;

    while ((match = headerRegex.exec(text)) !== null) {
      if (match.index > lastEnd) {
        sections.push({
          header: lastHeader,
          content: text.substring(lastEnd, match.index).trim(),
          startIndex: lastEnd,
          endIndex: match.index,
        });
      }

      lastHeader = match[2];
      lastEnd = match.index;
    }

    // Add final section
    if (lastEnd < text.length) {
      sections.push({
        header: lastHeader,
        content: text.substring(lastEnd).trim(),
        startIndex: lastEnd,
        endIndex: text.length,
      });
    }

    return sections.filter(s => s.content.length > 0);
  }
}

interface MarkdownSection {
  header: string;
  content: string;
  startIndex: number;
  endIndex: number;
}

// ============================================
// 7. Example Usage
// ============================================

function exampleTextSplitting() {
  console.log('='.repeat(50));
  console.log('✂️ RAG TEXT SPLITTING');
  console.log('='.repeat(50));

  const testCode = `
import { test, expect } from '@playwright/test';

test.describe('Login Tests', () => {
  test('should login with valid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#username', 'admin');
    await page.fill('#password', 'secret');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should show error for invalid password', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#username', 'admin');
    await page.fill('#password', 'wrong');
    await page.click('button[type="submit"]');
    await expect(page.locator('.error')).toBeVisible();
  });
});
`;

  console.log('\n📝 Original Code Length:', testCode.length);

  // Character splitter
  console.log('\n1️⃣ Character Splitter:');
  const charSplitter = new CharacterTextSplitter({ chunkSize: 200, chunkOverlap: 50 });
  const charChunks = charSplitter.split(testCode, 'doc-1');
  console.log(`   Chunks: ${charChunks.length}`);
  charChunks.forEach((chunk, i) => {
    console.log(`   Chunk ${i + 1}: ${chunk.content.length} chars`);
  });

  // Code-aware splitter
  console.log('\n2️⃣ Code-Aware Splitter:');
  const codeSplitter = new CodeAwareSplitter({ chunkSize: 500, chunkOverlap: 0 });
  const codeChunks = codeSplitter.split(testCode, 'doc-2');
  console.log(`   Chunks: ${codeChunks.length}`);
  codeChunks.forEach((chunk, i) => {
    console.log(`   Chunk ${i + 1}: ${chunk.metadata.section} (${chunk.content.length} chars)`);
  });

  // Markdown splitter
  const markdown = `
# Test Specification

## Login Feature

Users should be able to login with valid credentials.

### Test Cases

1. Valid login
2. Invalid password
3. Empty fields

## Dashboard Feature

After login, users see the dashboard.
`;

  console.log('\n3️⃣ Markdown Splitter:');
  const mdSplitter = new MarkdownSplitter({ chunkSize: 200, chunkOverlap: 0 });
  const mdChunks = mdSplitter.split(markdown, 'doc-3');
  console.log(`   Chunks: ${mdChunks.length}`);
  mdChunks.forEach((chunk, i) => {
    console.log(`   Chunk ${i + 1}: ${chunk.metadata.section} (${chunk.content.length} chars)`);
  });
}

/**
 * EXERCISE:
 * 1. Implement semantic splitting using NLP
 * 2. Add token-based splitting for LLMs
 * 3. Create custom splitter for Gherkin
 * 4. Implement adaptive chunk sizing
 * 5. Add chunk quality scoring
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you choose chunk size?
 * A1: Consider embedding model limits, retrieval
 *     precision needs, and content type. Smaller
 *     chunks = more precise, larger = more context.
 *
 * Q2: Why use overlap between chunks?
 * A2: Overlap ensures context isn't lost at chunk
 *     boundaries. Important for semantic continuity.
 */

/**
 * LEARNING:
 * - Chunk size affects retrieval quality
 * - Overlap maintains context continuity
 * - Code-aware splitting preserves semantics
 * - Different content needs different strategies
 *
 * ONE LINER:
 * "Text splitting: The art of meaningful division."
 */

export { CharacterTextSplitter, RecursiveCharacterSplitter, CodeAwareSplitter, MarkdownSplitter };
