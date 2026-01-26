/**
 * Lab 1291: File Operations Tool for AI Agents
 *
 * CONCEPT:
 * File operations enable AI agents to read, write, and manage files.
 * For test automation agents, this means reading test files, writing
 * generated tests, and managing test data.
 *
 * BULLET POINTS:
 * - Read: Load files, parse content, search patterns
 * - Write: Create files, append content, update sections
 * - Manage: List directories, move/copy files, delete
 * - Safety: Sandbox paths, backup before modify
 * - Formats: Handle JSON, YAML, TypeScript, Markdown
 *
 * EXAMPLES:
 * - Agent that reads existing tests to learn patterns
 * - Agent that writes generated test files
 * - Agent that updates test data files
 */

import * as fs from 'fs/promises';
import * as path from 'path';

// ============================================
// 1. File Operation Types
// ============================================

interface FileOperation {
  type: 'read' | 'write' | 'append' | 'delete' | 'list' | 'search' | 'exists';
  path: string;
  content?: string;
  pattern?: string;
}

interface FileResult {
  success: boolean;
  data?: any;
  error?: string;
}

interface FileInfo {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size: number;
  modified: Date;
}

// ============================================
// 2. File Operations Tool
// ============================================

class FileOperationsTool {
  private workspaceRoot: string;
  private allowedExtensions: string[];
  private maxFileSize: number;

  constructor(
    workspaceRoot: string,
    options: {
      allowedExtensions?: string[];
      maxFileSize?: number;
    } = {}
  ) {
    this.workspaceRoot = workspaceRoot;
    this.allowedExtensions = options.allowedExtensions || [
      '.ts', '.js', '.json', '.yaml', '.yml', '.md', '.txt'
    ];
    this.maxFileSize = options.maxFileSize || 1024 * 1024; // 1MB
  }

  // Execute file operation
  async execute(operation: FileOperation): Promise<FileResult> {
    // Validate path is within workspace
    const fullPath = this.resolvePath(operation.path);
    if (!fullPath.startsWith(this.workspaceRoot)) {
      return { success: false, error: 'Path outside workspace not allowed' };
    }

    try {
      switch (operation.type) {
        case 'read':
          return await this.readFile(fullPath);
        case 'write':
          return await this.writeFile(fullPath, operation.content || '');
        case 'append':
          return await this.appendFile(fullPath, operation.content || '');
        case 'delete':
          return await this.deleteFile(fullPath);
        case 'list':
          return await this.listDirectory(fullPath);
        case 'search':
          return await this.searchFiles(fullPath, operation.pattern || '');
        case 'exists':
          return await this.checkExists(fullPath);
        default:
          return { success: false, error: `Unknown operation: ${operation.type}` };
      }
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Resolve path safely
  private resolvePath(filePath: string): string {
    return path.resolve(this.workspaceRoot, filePath);
  }

  // Read file
  private async readFile(filePath: string): Promise<FileResult> {
    // Check extension
    const ext = path.extname(filePath);
    if (!this.allowedExtensions.includes(ext)) {
      return { success: false, error: `Extension not allowed: ${ext}` };
    }

    // Check file size
    const stats = await fs.stat(filePath);
    if (stats.size > this.maxFileSize) {
      return { success: false, error: `File too large: ${stats.size} bytes` };
    }

    const content = await fs.readFile(filePath, 'utf-8');
    console.log(`📖 Read: ${filePath} (${content.length} chars)`);

    return {
      success: true,
      data: {
        content,
        path: filePath,
        size: stats.size,
        lines: content.split('\n').length,
      },
    };
  }

  // Write file
  private async writeFile(filePath: string, content: string): Promise<FileResult> {
    // Check extension
    const ext = path.extname(filePath);
    if (!this.allowedExtensions.includes(ext)) {
      return { success: false, error: `Extension not allowed: ${ext}` };
    }

    // Create backup if file exists
    try {
      await fs.access(filePath);
      const backupPath = `${filePath}.backup`;
      await fs.copyFile(filePath, backupPath);
      console.log(`💾 Backup created: ${backupPath}`);
    } catch {
      // File doesn't exist, no backup needed
    }

    // Ensure directory exists
    await fs.mkdir(path.dirname(filePath), { recursive: true });

    await fs.writeFile(filePath, content, 'utf-8');
    console.log(`✍️ Written: ${filePath} (${content.length} chars)`);

    return { success: true, data: { path: filePath, size: content.length } };
  }

  // Append to file
  private async appendFile(filePath: string, content: string): Promise<FileResult> {
    await fs.appendFile(filePath, content, 'utf-8');
    console.log(`➕ Appended to: ${filePath}`);

    return { success: true };
  }

  // Delete file
  private async deleteFile(filePath: string): Promise<FileResult> {
    // Create backup before delete
    const backupPath = `${filePath}.deleted`;
    await fs.copyFile(filePath, backupPath);

    await fs.unlink(filePath);
    console.log(`🗑️ Deleted: ${filePath} (backup: ${backupPath})`);

    return { success: true };
  }

  // List directory
  private async listDirectory(dirPath: string): Promise<FileResult> {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    const files: FileInfo[] = await Promise.all(
      entries.map(async (entry) => {
        const fullPath = path.join(dirPath, entry.name);
        const stats = await fs.stat(fullPath);

        return {
          name: entry.name,
          path: fullPath,
          type: entry.isDirectory() ? 'directory' : 'file',
          size: stats.size,
          modified: stats.mtime,
        } as FileInfo;
      })
    );

    console.log(`📁 Listed: ${dirPath} (${files.length} items)`);

    return { success: true, data: { files } };
  }

  // Search files for pattern
  private async searchFiles(dirPath: string, pattern: string): Promise<FileResult> {
    const matches: { file: string; line: number; content: string }[] = [];
    const regex = new RegExp(pattern, 'gi');

    const searchDir = async (dir: string) => {
      const entries = await fs.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
          await searchDir(fullPath);
        } else if (this.allowedExtensions.includes(path.extname(entry.name))) {
          const content = await fs.readFile(fullPath, 'utf-8');
          const lines = content.split('\n');

          lines.forEach((line, i) => {
            if (regex.test(line)) {
              matches.push({
                file: fullPath,
                line: i + 1,
                content: line.trim().substring(0, 100),
              });
            }
          });
        }
      }
    };

    await searchDir(dirPath);
    console.log(`🔍 Search "${pattern}": ${matches.length} matches`);

    return { success: true, data: { matches } };
  }

  // Check if file/directory exists
  private async checkExists(filePath: string): Promise<FileResult> {
    try {
      const stats = await fs.stat(filePath);
      return {
        success: true,
        data: {
          exists: true,
          type: stats.isDirectory() ? 'directory' : 'file',
        },
      };
    } catch {
      return { success: true, data: { exists: false } };
    }
  }
}

// ============================================
// 3. Test File Manager
// ============================================

class TestFileManager {
  private fileTool: FileOperationsTool;

  constructor(workspaceRoot: string) {
    this.fileTool = new FileOperationsTool(workspaceRoot, {
      allowedExtensions: ['.ts', '.js', '.json', '.spec.ts', '.test.ts'],
    });
  }

  // Read all test files
  async readTestFiles(testDir: string): Promise<{ path: string; content: string }[]> {
    const result = await this.fileTool.execute({
      type: 'list',
      path: testDir,
    });

    if (!result.success) return [];

    const testFiles: { path: string; content: string }[] = [];

    for (const file of result.data.files) {
      if (file.type === 'file' && file.name.includes('.spec.')) {
        const readResult = await this.fileTool.execute({
          type: 'read',
          path: file.path,
        });

        if (readResult.success) {
          testFiles.push({
            path: file.path,
            content: readResult.data.content,
          });
        }
      }
    }

    return testFiles;
  }

  // Write generated test
  async writeTest(testPath: string, testCode: string): Promise<boolean> {
    const result = await this.fileTool.execute({
      type: 'write',
      path: testPath,
      content: testCode,
    });

    return result.success;
  }

  // Find tests by pattern
  async findTests(pattern: string): Promise<string[]> {
    const result = await this.fileTool.execute({
      type: 'search',
      path: '.',
      pattern,
    });

    if (!result.success) return [];

    return result.data.matches.map((m: any) => m.file);
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleFileOperations() {
  const fileTool = new FileOperationsTool('/workspace/tests');

  // Read a test file
  const readResult = await fileTool.execute({
    type: 'read',
    path: 'login.spec.ts',
  });

  if (readResult.success) {
    console.log(`Read ${readResult.data.lines} lines`);
  }

  // Write a new test
  const testCode = `
import { test, expect } from '@playwright/test';

test('generated test', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Home/);
});
`;

  await fileTool.execute({
    type: 'write',
    path: 'generated.spec.ts',
    content: testCode,
  });

  // Search for patterns
  await fileTool.execute({
    type: 'search',
    path: '.',
    pattern: 'expect\\(page\\)',
  });
}

/**
 * EXERCISE:
 * 1. Add file versioning with git integration
 * 2. Implement file diff and merge
 * 3. Add support for binary files (images)
 * 4. Create file templates for common patterns
 * 5. Implement file locking for concurrent access
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you make file operations safe for AI agents?
 * A1: Sandbox to workspace directory, whitelist extensions,
 *     limit file sizes, create backups before modifications,
 *     and log all operations for audit.
 *
 * Q2: How do you handle large codebases?
 * A2: Use lazy loading, implement pagination for directory
 *     listings, cache frequently accessed files, and use
 *     streaming for large files.
 */

/**
 * LEARNING:
 * - File operations need strict sandboxing
 * - Backups prevent data loss
 * - Extension whitelists prevent security issues
 * - Search enables pattern-based discovery
 *
 * ONE LINER:
 * "File operations: Let your agent read and write code safely."
 */

export { FileOperationsTool, TestFileManager };
