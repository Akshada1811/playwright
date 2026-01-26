/**
 * Lab 1052: Smart Test Selector Introduction
 *
 * CONCEPT:
 * Smart test selection uses code analysis and ML to run only the tests
 * affected by code changes. Instead of running all tests, it identifies
 * which tests are relevant, dramatically reducing CI/CD time.
 *
 * BULLET POINTS:
 * - Impact analysis: Map code changes to affected tests
 * - Dependency graph: Track which tests depend on which code
 * - Risk scoring: Prioritize tests by failure likelihood
 * - Historical data: Learn from past test results
 * - Git integration: Analyze changed files in commits/PRs
 *
 * EXAMPLES:
 * - Changed LoginPage.ts → Run login.spec.ts, auth.spec.ts
 * - Changed utils/api.ts → Run all API-related tests
 * - Changed config → Run smoke tests first
 */

// ============================================
// 1. Code Change Analyzer
// ============================================

interface FileChange {
  path: string;
  changeType: 'added' | 'modified' | 'deleted';
  linesChanged: number;
}

interface TestMapping {
  testFile: string;
  dependsOn: string[];  // Source files this test depends on
  tags: string[];
  lastRunTime: number;  // ms
  failureRate: number;  // 0-1
}

class CodeChangeAnalyzer {
  async getChangedFiles(baseBranch: string = 'main'): Promise<FileChange[]> {
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);

    try {
      const { stdout } = await execAsync(
        `git diff --name-status ${baseBranch}...HEAD`
      );

      return stdout.split('\n')
        .filter(line => line.trim())
        .map(line => {
          const [status, path] = line.split('\t');
          return {
            path,
            changeType: this.parseStatus(status),
            linesChanged: 0, // Would need additional git command
          };
        });
    } catch (error) {
      console.error('Failed to get changed files:', error);
      return [];
    }
  }

  private parseStatus(status: string): 'added' | 'modified' | 'deleted' {
    switch (status) {
      case 'A': return 'added';
      case 'D': return 'deleted';
      default: return 'modified';
    }
  }

  async getChangedFilesFromCommit(commitHash: string): Promise<FileChange[]> {
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);

    const { stdout } = await execAsync(
      `git diff-tree --no-commit-id --name-status -r ${commitHash}`
    );

    return stdout.split('\n')
      .filter(line => line.trim())
      .map(line => {
        const [status, path] = line.split('\t');
        return {
          path,
          changeType: this.parseStatus(status),
          linesChanged: 0,
        };
      });
  }
}

// ============================================
// 2. Test Dependency Mapper
// ============================================

class TestDependencyMapper {
  private mappings: Map<string, TestMapping> = new Map();

  // Build dependency map by analyzing imports
  async buildDependencyMap(testDir: string): Promise<void> {
    const fs = await import('fs');
    const path = await import('path');
    const glob = await import('glob');

    const testFiles = glob.sync(`${testDir}/**/*.spec.ts`);

    for (const testFile of testFiles) {
      const content = fs.readFileSync(testFile, 'utf-8');
      const dependencies = this.extractDependencies(content);

      this.mappings.set(testFile, {
        testFile,
        dependsOn: dependencies,
        tags: this.extractTags(content),
        lastRunTime: 0,
        failureRate: 0,
      });
    }
  }

  private extractDependencies(content: string): string[] {
    const dependencies: string[] = [];

    // Match import statements
    const importRegex = /import\s+.*\s+from\s+['"](.+)['"]/g;
    let match;

    while ((match = importRegex.exec(content)) !== null) {
      const importPath = match[1];
      // Skip node_modules imports
      if (!importPath.startsWith('.') && !importPath.startsWith('@/')) {
        continue;
      }
      dependencies.push(importPath);
    }

    return dependencies;
  }

  private extractTags(content: string): string[] {
    const tags: string[] = [];

    // Match test.describe or test with tags
    const tagRegex = /@(\w+)/g;
    let match;

    while ((match = tagRegex.exec(content)) !== null) {
      tags.push(match[1]);
    }

    return tags;
  }

  getTestsForChangedFiles(changedFiles: FileChange[]): string[] {
    const affectedTests = new Set<string>();

    for (const [testFile, mapping] of this.mappings) {
      for (const changedFile of changedFiles) {
        // Check if test depends on changed file
        if (mapping.dependsOn.some(dep =>
          changedFile.path.includes(dep.replace(/^\.\//, ''))
        )) {
          affectedTests.add(testFile);
        }

        // If test file itself changed, include it
        if (changedFile.path === testFile) {
          affectedTests.add(testFile);
        }
      }
    }

    return Array.from(affectedTests);
  }
}

// ============================================
// 3. Smart Test Selector
// ============================================

interface SelectionResult {
  selectedTests: string[];
  reason: string;
  estimatedTime: number;
  coverage: number;
}

class SmartTestSelector {
  private changeAnalyzer: CodeChangeAnalyzer;
  private dependencyMapper: TestDependencyMapper;
  private testHistory: Map<string, { passed: number; failed: number; avgTime: number }>;

  constructor() {
    this.changeAnalyzer = new CodeChangeAnalyzer();
    this.dependencyMapper = new TestDependencyMapper();
    this.testHistory = new Map();
  }

  async initialize(testDir: string): Promise<void> {
    await this.dependencyMapper.buildDependencyMap(testDir);
    console.log('✅ Dependency map built');
  }

  async selectTests(baseBranch: string = 'main'): Promise<SelectionResult> {
    // 1. Get changed files
    const changedFiles = await this.changeAnalyzer.getChangedFiles(baseBranch);
    console.log(`📝 Changed files: ${changedFiles.length}`);

    if (changedFiles.length === 0) {
      return {
        selectedTests: [],
        reason: 'No changes detected',
        estimatedTime: 0,
        coverage: 0,
      };
    }

    // 2. Find affected tests
    const affectedTests = this.dependencyMapper.getTestsForChangedFiles(changedFiles);

    // 3. Prioritize by risk
    const prioritizedTests = this.prioritizeByRisk(affectedTests);

    // 4. Calculate estimated time
    const estimatedTime = this.calculateEstimatedTime(prioritizedTests);

    return {
      selectedTests: prioritizedTests,
      reason: `${changedFiles.length} files changed, ${prioritizedTests.length} tests affected`,
      estimatedTime,
      coverage: this.calculateCoverage(prioritizedTests),
    };
  }

  private prioritizeByRisk(tests: string[]): string[] {
    return tests.sort((a, b) => {
      const historyA = this.testHistory.get(a);
      const historyB = this.testHistory.get(b);

      // Higher failure rate = higher priority
      const riskA = historyA ? historyA.failed / (historyA.passed + historyA.failed) : 0.5;
      const riskB = historyB ? historyB.failed / (historyB.passed + historyB.failed) : 0.5;

      return riskB - riskA;
    });
  }

  private calculateEstimatedTime(tests: string[]): number {
    return tests.reduce((total, test) => {
      const history = this.testHistory.get(test);
      return total + (history?.avgTime || 30000); // Default 30s
    }, 0);
  }

  private calculateCoverage(selectedTests: string[]): number {
    const totalTests = this.dependencyMapper['mappings'].size;
    return totalTests > 0 ? (selectedTests.length / totalTests) * 100 : 0;
  }

  // Update history after test run
  updateHistory(testFile: string, passed: boolean, duration: number): void {
    const existing = this.testHistory.get(testFile) || { passed: 0, failed: 0, avgTime: 0 };

    if (passed) {
      existing.passed++;
    } else {
      existing.failed++;
    }

    // Rolling average
    existing.avgTime = (existing.avgTime + duration) / 2;

    this.testHistory.set(testFile, existing);
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function demonstrateSmartSelection() {
  const selector = new SmartTestSelector();

  // Initialize with test directory
  await selector.initialize('./tests');

  // Select tests based on changes
  const result = await selector.selectTests('main');

  console.log('\n📊 Smart Test Selection Results:');
  console.log(`   Reason: ${result.reason}`);
  console.log(`   Tests to run: ${result.selectedTests.length}`);
  console.log(`   Estimated time: ${(result.estimatedTime / 1000).toFixed(1)}s`);
  console.log(`   Coverage: ${result.coverage.toFixed(1)}%`);

  if (result.selectedTests.length > 0) {
    console.log('\n   Selected tests:');
    result.selectedTests.forEach(t => console.log(`   - ${t}`));
  }
}

/**
 * EXERCISE:
 * 1. Build a dependency map for your test suite
 * 2. Integrate with git to detect changed files
 * 3. Add ML-based risk scoring using historical data
 * 4. Create a CI/CD plugin for smart test selection
 * 5. Measure time savings vs running all tests
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How does smart test selection reduce CI time?
 * A1: Instead of running all tests, it only runs tests affected
 *     by code changes. A 1000-test suite might only need 50 tests
 *     for a small change.
 *
 * Q2: What if smart selection misses a failing test?
 * A2: Run full suite periodically (nightly), use risk scoring
 *     to include high-risk tests, and track selection accuracy.
 */

/**
 * LEARNING:
 * - Smart selection maps code changes to affected tests
 * - Dependency analysis identifies test-code relationships
 * - Historical data improves selection accuracy
 * - Balance speed vs coverage based on context
 *
 * ONE LINER:
 * "Smart test selection: Run the right tests, not all tests."
 */

export { SmartTestSelector, CodeChangeAnalyzer, TestDependencyMapper };
