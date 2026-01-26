/**
 * Lab 1365: Playwright Debugging Review - Interview Prep
 *
 * CONCEPT:
 * Debugging Playwright tests requires understanding various tools:
 * Playwright Inspector, trace viewer, console logs, and VS Code
 * integration. Mastering these speeds up test development.
 *
 * BULLET POINTS:
 * - Playwright Inspector (--debug)
 * - Trace Viewer
 * - Console logging
 * - VS Code debugging
 * - Screenshot debugging
 *
 * EXAMPLES:
 * - Debug failing tests
 * - Analyze traces
 * - Step through tests
 */

// ============================================
// 1. Debugging Tools Reference
// ============================================

interface DebugTool {
  tool: string;
  command: string;
  description: string;
  useCase: string;
}

const DEBUG_TOOLS: DebugTool[] = [
  { tool: 'Playwright Inspector', command: 'npx playwright test --debug', description: 'Step through tests with UI', useCase: 'Interactive debugging' },
  { tool: 'UI Mode', command: 'npx playwright test --ui', description: 'Visual test runner', useCase: 'Watch mode, time travel' },
  { tool: 'Trace Viewer', command: 'npx playwright show-trace trace.zip', description: 'Analyze recorded traces', useCase: 'Post-mortem debugging' },
  { tool: 'Headed Mode', command: 'npx playwright test --headed', description: 'See browser during test', useCase: 'Visual verification' },
  { tool: 'Slow Motion', command: '--headed --slowmo=1000', description: 'Slow down actions', useCase: 'Watch test execution' },
  { tool: 'Codegen', command: 'npx playwright codegen', description: 'Record actions', useCase: 'Generate locators' },
];

// ============================================
// 2. Debugging Techniques
// ============================================

const DEBUG_TECHNIQUES = {
  pauseInTest: `
// Pause test execution
await page.pause();  // Opens Inspector`,

  consoleLog: `
// Log element state
console.log(await locator.textContent());
console.log(await locator.isVisible());`,

  screenshot: `
// Take screenshot for debugging
await page.screenshot({ path: 'debug.png' });
await locator.screenshot({ path: 'element.png' });`,

  traceConfig: `
// Enable trace in config
use: {
  trace: 'on-first-retry',  // or 'on', 'retain-on-failure'
}`,

  vsCodeLaunch: `
// .vscode/launch.json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Playwright",
  "program": "\${workspaceFolder}/node_modules/.bin/playwright",
  "args": ["test", "--debug"],
}`,
};

// ============================================
// 3. Interview Questions & Answers
// ============================================

interface InterviewQA {
  question: string;
  answer: string;
}

const DEBUG_INTERVIEW_QA: InterviewQA[] = [
  {
    question: 'How do you debug a failing test in Playwright?',
    answer: 'Run with --debug flag to open Inspector, use page.pause() to stop at specific point, enable trace to analyze after failure, or use --ui mode for visual debugging.',
  },
  {
    question: 'What is the Trace Viewer and when would you use it?',
    answer: 'Trace Viewer shows timeline of test execution with screenshots, network, console logs. Use it for post-mortem debugging of CI failures.',
  },
  {
    question: 'How do you debug tests in VS Code?',
    answer: 'Install Playwright extension, use "Debug Test" code lens, or configure launch.json. Set breakpoints in test code.',
  },
  {
    question: 'How do you find the right locator for an element?',
    answer: 'Use Codegen (npx playwright codegen) to record, or use Inspector "Pick locator" feature. Prefer role-based locators.',
  },
];

// ============================================
// 4. Debugging Best Practices
// ============================================

const DEBUG_BEST_PRACTICES = [
  '✅ Use page.pause() for interactive debugging',
  '✅ Enable trace on-first-retry in CI',
  '✅ Use UI mode for local development',
  '✅ Take screenshots at key points',
  '✅ Use Codegen to find locators',
  '❌ Avoid console.log for production tests',
  '❌ Avoid leaving page.pause() in code',
  '❌ Avoid debugging in headless mode',
];

// ============================================
// 5. Practice Scenarios
// ============================================

function demonstrateDebugging(): void {
  console.log('='.repeat(50));
  console.log('🔍 PLAYWRIGHT DEBUGGING REVIEW');
  console.log('='.repeat(50));

  // Debug tools
  console.log('\n1️⃣ Debugging Tools:\n');
  DEBUG_TOOLS.slice(0, 4).forEach(tool => {
    console.log(`   🛠️ ${tool.tool}`);
    console.log(`      Command: ${tool.command}`);
    console.log(`      Use: ${tool.useCase}`);
  });

  // Techniques
  console.log('\n2️⃣ Quick Techniques:\n');
  console.log('   • await page.pause() - Opens Inspector');
  console.log('   • --debug flag - Step through test');
  console.log('   • --ui flag - Visual test runner');
  console.log('   • trace: "on" - Record execution');

  // Interview Q&A
  console.log('\n3️⃣ Interview Questions:\n');
  DEBUG_INTERVIEW_QA.slice(0, 2).forEach((qa, i) => {
    console.log(`   Q${i + 1}: ${qa.question}`);
    console.log(`   A: ${qa.answer.substring(0, 80)}...`);
    console.log();
  });

  // Best practices
  console.log('4️⃣ Best Practices:\n');
  DEBUG_BEST_PRACTICES.slice(0, 4).forEach(practice => {
    console.log(`   ${practice}`);
  });
}

// Run demonstration
demonstrateDebugging();

/**
 * EXERCISE:
 * 1. Debug a failing test with Inspector
 * 2. Analyze a trace file
 * 3. Set up VS Code debugging
 * 4. Use Codegen to find locators
 * 5. Debug network issues
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you run a single test in debug mode?
 * A1: npx playwright test tests/login.spec.ts:10 --debug
 *     (line 10 is the test line number)
 *
 * Q2: How do you view trace from a failed CI run?
 * A2: Download trace.zip artifact, run:
 *     npx playwright show-trace trace.zip
 */

/**
 * LEARNING:
 * - Inspector enables step-by-step debugging
 * - Trace Viewer shows full execution history
 * - UI mode combines watching and debugging
 * - Codegen helps find reliable locators
 *
 * ONE LINER:
 * "Debug smart: Inspector first, trace second."
 */

export { DEBUG_TOOLS, DEBUG_INTERVIEW_QA, DEBUG_BEST_PRACTICES };
