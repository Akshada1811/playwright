/**
 * Lab 1221: Debugging on Cloud Grids
 *
 * CONCEPT:
 * Debugging tests on cloud grids requires different techniques than
 * local debugging. Cloud providers offer tools like video, screenshots,
 * network logs, and console logs to help identify issues.
 *
 * BULLET POINTS:
 * - Video analysis
 * - Screenshot comparison
 * - Network log inspection
 * - Console log capture
 * - Session replay
 *
 * EXAMPLES:
 * - Debug flaky tests
 * - Analyze network failures
 * - Inspect console errors
 */

// ============================================
// 1. Debugging Tools
// ============================================

interface DebugArtifact {
  type: 'video' | 'screenshot' | 'network' | 'console' | 'trace';
  path: string;
  timestamp: Date;
}

interface DebugSession {
  sessionId: string;
  testName: string;
  status: 'passed' | 'failed';
  artifacts: DebugArtifact[];
  error?: string;
}

// ============================================
// 2. Cloud Grid Debug Manager
// ============================================

class CloudDebugManager {
  private provider: 'browserstack' | 'saucelabs' | 'lambdatest';
  private sessions: Map<string, DebugSession> = new Map();

  constructor(provider: 'browserstack' | 'saucelabs' | 'lambdatest') {
    this.provider = provider;
  }

  // Get debug capabilities
  getDebugCapabilities(): object {
    const caps: Record<string, object> = {
      browserstack: {
        'browserstack.debug': true,
        'browserstack.networkLogs': true,
        'browserstack.consoleLogs': 'verbose',
        'browserstack.video': true,
      },
      saucelabs: {
        'sauce:options': {
          recordVideo: true,
          recordScreenshots: true,
          extendedDebugging: true,
          capturePerformance: true,
        },
      },
      lambdatest: {
        'LT:Options': {
          video: true,
          network: true,
          console: true,
          tunnel: false,
        },
      },
    };

    return caps[this.provider];
  }

  // Create debug session
  createSession(sessionId: string, testName: string): DebugSession {
    const session: DebugSession = {
      sessionId,
      testName,
      status: 'passed',
      artifacts: [],
    };
    this.sessions.set(sessionId, session);
    return session;
  }

  // Add artifact to session
  addArtifact(sessionId: string, artifact: DebugArtifact): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.artifacts.push(artifact);
    }
  }

  // Mark session as failed
  markFailed(sessionId: string, error: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = 'failed';
      session.error = error;
    }
  }

  // Get session URL
  getSessionUrl(sessionId: string): string {
    const urls: Record<string, string> = {
      browserstack: `https://automate.browserstack.com/dashboard/v2/sessions/${sessionId}`,
      saucelabs: `https://app.saucelabs.com/tests/${sessionId}`,
      lambdatest: `https://automation.lambdatest.com/test?testID=${sessionId}`,
    };
    return urls[this.provider];
  }
}

// ============================================
// 3. Debug Checklist
// ============================================

const DEBUG_CHECKLIST = {
  videoAnalysis: [
    'Watch the video at 0.5x speed',
    'Note the exact moment of failure',
    'Check for unexpected popups or dialogs',
    'Verify page load completed',
    'Look for timing issues',
  ],
  networkLogs: [
    'Check for failed API calls (4xx, 5xx)',
    'Verify request payloads',
    'Check response times',
    'Look for CORS errors',
    'Verify authentication headers',
  ],
  consoleLogs: [
    'Search for JavaScript errors',
    'Check for unhandled promise rejections',
    'Look for deprecation warnings',
    'Verify expected console.log output',
  ],
  screenshots: [
    'Compare with baseline',
    'Check element visibility',
    'Verify layout on different viewports',
    'Look for loading spinners',
  ],
};

// ============================================
// 4. Playwright Trace Viewer
// ============================================

const TRACE_CONFIG = `
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    // Trace recording
    trace: 'retain-on-failure',  // 'off' | 'on' | 'retain-on-failure'
  },
});

// View trace after test
// npx playwright show-trace test-results/trace.zip
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleDebugging(): void {
  console.log('='.repeat(50));
  console.log('🔍 DEBUGGING ON CLOUD GRIDS');
  console.log('='.repeat(50));

  // Debug capabilities
  console.log('\n1️⃣ Debug Capabilities:\n');
  const manager = new CloudDebugManager('browserstack');
  const caps = manager.getDebugCapabilities();
  Object.entries(caps).slice(0, 3).forEach(([key, value]) => {
    console.log(`   ${key}: ${value}`);
  });

  // Debug checklist
  console.log('\n2️⃣ Debug Checklist:\n');
  console.log('   Video Analysis:');
  DEBUG_CHECKLIST.videoAnalysis.slice(0, 2).forEach(item => {
    console.log(`     • ${item}`);
  });
  console.log('   Network Logs:');
  DEBUG_CHECKLIST.networkLogs.slice(0, 2).forEach(item => {
    console.log(`     • ${item}`);
  });

  // Session URL
  console.log('\n3️⃣ Session URLs:\n');
  console.log(`   BrowserStack: ${manager.getSessionUrl('abc123')}`);

  // Playwright trace
  console.log('\n4️⃣ Playwright Trace:\n');
  console.log("   trace: 'retain-on-failure'");
  console.log('   npx playwright show-trace trace.zip');
}

// Run example
exampleDebugging();

/**
 * EXERCISE:
 * 1. Enable debug capabilities
 * 2. Run a failing test
 * 3. Analyze video recording
 * 4. Check network logs
 * 5. Use Playwright trace viewer
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you debug flaky tests on cloud grids?
 * A1: Enable video and network logs. Run the test
 *     multiple times. Compare passing vs failing runs.
 *     Look for timing issues or race conditions.
 *
 * Q2: What's the most useful debug artifact?
 * A2: Video for visual issues, network logs for API
 *     failures, console logs for JS errors, trace
 *     for step-by-step analysis.
 */

/**
 * LEARNING:
 * - Enable all debug options for failing tests
 * - Video shows exactly what happened
 * - Network logs reveal API issues
 * - Playwright trace provides detailed timeline
 *
 * ONE LINER:
 * "Debug artifacts: Your eyes in the cloud."
 */

export { CloudDebugManager, DEBUG_CHECKLIST, TRACE_CONFIG };
