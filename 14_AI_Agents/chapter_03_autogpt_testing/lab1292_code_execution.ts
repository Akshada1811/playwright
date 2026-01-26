/**
 * Lab 1292: Code Execution Tool for AI Agents
 *
 * CONCEPT:
 * Code execution enables AI agents to run generated code, execute tests,
 * and validate their outputs. This is essential for agents that generate
 * and verify test code autonomously.
 *
 * BULLET POINTS:
 * - Sandboxing: Isolate code execution for safety
 * - Timeout: Prevent infinite loops
 * - Output capture: Collect stdout, stderr, exit codes
 * - Resource limits: CPU, memory constraints
 * - Validation: Verify code before execution
 *
 * EXAMPLES:
 * - Agent that runs generated Playwright tests
 * - Agent that validates TypeScript compilation
 * - Agent that executes and analyzes test results
 */

import { spawn, ChildProcess } from 'child_process';

// ============================================
// 1. Execution Types
// ============================================

interface ExecutionRequest {
  code?: string;
  command: string;
  args?: string[];
  cwd?: string;
  timeout?: number;
  env?: Record<string, string>;
}

interface ExecutionResult {
  success: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
  duration: number;
  timedOut: boolean;
  error?: string;
}

interface TestExecutionResult extends ExecutionResult {
  passed: number;
  failed: number;
  skipped: number;
  testResults?: TestCaseResult[];
}

interface TestCaseResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: string;
}

// ============================================
// 2. Code Executor
// ============================================

class CodeExecutor {
  private defaultTimeout: number;
  private allowedCommands: string[];

  constructor(options: {
    defaultTimeout?: number;
    allowedCommands?: string[];
  } = {}) {
    this.defaultTimeout = options.defaultTimeout || 60000; // 1 minute
    this.allowedCommands = options.allowedCommands || [
      'npx', 'npm', 'node', 'tsc', 'playwright'
    ];
  }

  // Execute a command
  async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    // Validate command
    const baseCommand = request.command.split(' ')[0];
    if (!this.allowedCommands.includes(baseCommand)) {
      return {
        success: false,
        exitCode: -1,
        stdout: '',
        stderr: `Command not allowed: ${baseCommand}`,
        duration: 0,
        timedOut: false,
        error: 'Command not in allowlist',
      };
    }

    const timeout = request.timeout || this.defaultTimeout;
    const startTime = Date.now();

    return new Promise((resolve) => {
      let stdout = '';
      let stderr = '';
      let timedOut = false;

      const process = spawn(request.command, request.args || [], {
        cwd: request.cwd || process.cwd(),
        env: { ...process.env, ...request.env },
        shell: true,
      });

      // Capture output
      process.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      // Timeout handler
      const timeoutId = setTimeout(() => {
        timedOut = true;
        process.kill('SIGTERM');
      }, timeout);

      // Process completion
      process.on('close', (code) => {
        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;

        console.log(`⚡ Executed: ${request.command} (${duration}ms)`);

        resolve({
          success: code === 0 && !timedOut,
          exitCode: code || 0,
          stdout,
          stderr,
          duration,
          timedOut,
        });
      });

      process.on('error', (error) => {
        clearTimeout(timeoutId);
        resolve({
          success: false,
          exitCode: -1,
          stdout,
          stderr: error.message,
          duration: Date.now() - startTime,
          timedOut: false,
          error: error.message,
        });
      });
    });
  }

  // Execute TypeScript code
  async executeTypeScript(code: string, cwd: string): Promise<ExecutionResult> {
    // Write code to temp file
    const tempFile = `temp_${Date.now()}.ts`;
    const fs = await import('fs/promises');
    const path = await import('path');

    const filePath = path.join(cwd, tempFile);
    await fs.writeFile(filePath, code);

    try {
      // Compile TypeScript
      const compileResult = await this.execute({
        command: 'npx',
        args: ['tsc', '--noEmit', tempFile],
        cwd,
      });

      if (!compileResult.success) {
        return {
          ...compileResult,
          error: 'TypeScript compilation failed',
        };
      }

      // Execute with ts-node
      const runResult = await this.execute({
        command: 'npx',
        args: ['ts-node', tempFile],
        cwd,
      });

      return runResult;
    } finally {
      // Cleanup
      await fs.unlink(filePath).catch(() => {});
    }
  }
}

// ============================================
// 3. Playwright Test Executor
// ============================================

class PlaywrightTestExecutor {
  private executor: CodeExecutor;
  private projectRoot: string;

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot;
    this.executor = new CodeExecutor({
      defaultTimeout: 300000, // 5 minutes for tests
      allowedCommands: ['npx', 'playwright'],
    });
  }

  // Run all tests
  async runAllTests(): Promise<TestExecutionResult> {
    const result = await this.executor.execute({
      command: 'npx',
      args: ['playwright', 'test', '--reporter=json'],
      cwd: this.projectRoot,
    });

    return this.parseTestResults(result);
  }

  // Run specific test file
  async runTestFile(testFile: string): Promise<TestExecutionResult> {
    const result = await this.executor.execute({
      command: 'npx',
      args: ['playwright', 'test', testFile, '--reporter=json'],
      cwd: this.projectRoot,
    });

    return this.parseTestResults(result);
  }

  // Run tests matching pattern
  async runTestsMatching(pattern: string): Promise<TestExecutionResult> {
    const result = await this.executor.execute({
      command: 'npx',
      args: ['playwright', 'test', '--grep', pattern, '--reporter=json'],
      cwd: this.projectRoot,
    });

    return this.parseTestResults(result);
  }

  // Parse Playwright JSON output
  private parseTestResults(result: ExecutionResult): TestExecutionResult {
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    const testResults: TestCaseResult[] = [];

    try {
      // Try to parse JSON output
      const jsonMatch = result.stdout.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const report = JSON.parse(jsonMatch[0]);

        if (report.suites) {
          for (const suite of report.suites) {
            for (const spec of suite.specs || []) {
              const status = spec.ok ? 'passed' : 'failed';
              if (status === 'passed') passed++;
              else failed++;

              testResults.push({
                name: spec.title,
                status,
                duration: spec.tests?.[0]?.results?.[0]?.duration || 0,
                error: spec.tests?.[0]?.results?.[0]?.error?.message,
              });
            }
          }
        }
      }
    } catch {
      // Fallback: parse text output
      const passMatch = result.stdout.match(/(\d+) passed/);
      const failMatch = result.stdout.match(/(\d+) failed/);
      const skipMatch = result.stdout.match(/(\d+) skipped/);

      passed = passMatch ? parseInt(passMatch[1]) : 0;
      failed = failMatch ? parseInt(failMatch[1]) : 0;
      skipped = skipMatch ? parseInt(skipMatch[1]) : 0;
    }

    console.log(`🧪 Tests: ${passed} passed, ${failed} failed, ${skipped} skipped`);

    return {
      ...result,
      passed,
      failed,
      skipped,
      testResults,
    };
  }

  // Validate test file compiles
  async validateTestFile(testFile: string): Promise<boolean> {
    const result = await this.executor.execute({
      command: 'npx',
      args: ['tsc', '--noEmit', testFile],
      cwd: this.projectRoot,
    });

    return result.success;
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleCodeExecution() {
  const executor = new CodeExecutor();

  // Run a simple command
  const result = await executor.execute({
    command: 'node',
    args: ['-e', 'console.log("Hello from AI agent")'],
  });

  console.log('Output:', result.stdout);

  // Run Playwright tests
  const testExecutor = new PlaywrightTestExecutor('/workspace/project');

  const testResult = await testExecutor.runTestFile('login.spec.ts');
  console.log(`Test Results: ${testResult.passed}/${testResult.passed + testResult.failed} passed`);
}

/**
 * EXERCISE:
 * 1. Add Docker-based sandboxing for code execution
 * 2. Implement resource monitoring (CPU, memory)
 * 3. Add support for parallel test execution
 * 4. Create execution history and caching
 * 5. Implement code validation before execution
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you safely execute AI-generated code?
 * A1: Use sandboxing (Docker, VM), set strict timeouts,
 *     limit allowed commands, validate code before running,
 *     and monitor resource usage.
 *
 * Q2: How do you handle test execution failures?
 * A2: Capture detailed error output, parse test results,
 *     identify specific failing tests, and provide
 *     actionable error messages for the agent.
 */

/**
 * LEARNING:
 * - Code execution needs strict safety controls
 * - Timeouts prevent runaway processes
 * - Command allowlists limit attack surface
 * - Structured output parsing enables analysis
 *
 * ONE LINER:
 * "Code execution: Let your agent run and learn from tests."
 */

export { CodeExecutor, PlaywrightTestExecutor };
