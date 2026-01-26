/**
 * Lab 1428: Contributing to Open Source
 *
 * CONCEPT:
 * Open source contributions demonstrate collaboration skills, code quality,
 * and community involvement. They're highly valued by employers and help
 * you learn from experienced developers.
 *
 * BULLET POINTS:
 * - Finding projects
 * - Making first contribution
 * - PR best practices
 * - Building reputation
 * - Creating your own projects
 *
 * EXAMPLES:
 * - Documentation fixes
 * - Bug fixes
 * - Feature contributions
 */

// ============================================
// 1. Contribution Types
// ============================================

interface ContributionType {
  name: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  impact: 'low' | 'medium' | 'high';
  examples: string[];
}

const CONTRIBUTION_TYPES: ContributionType[] = [
  {
    name: 'Documentation',
    description: 'Improve docs, fix typos, add examples',
    difficulty: 'beginner',
    impact: 'medium',
    examples: [
      'Fix typos in README',
      'Add code examples',
      'Improve installation guide',
      'Translate documentation',
    ],
  },
  {
    name: 'Bug Fixes',
    description: 'Fix reported issues',
    difficulty: 'intermediate',
    impact: 'high',
    examples: [
      'Fix edge case bugs',
      'Resolve race conditions',
      'Fix compatibility issues',
      'Address security vulnerabilities',
    ],
  },
  {
    name: 'Tests',
    description: 'Add or improve test coverage',
    difficulty: 'intermediate',
    impact: 'high',
    examples: [
      'Add missing unit tests',
      'Improve test coverage',
      'Add integration tests',
      'Fix flaky tests',
    ],
  },
  {
    name: 'Features',
    description: 'Implement new functionality',
    difficulty: 'advanced',
    impact: 'high',
    examples: [
      'Implement requested features',
      'Add new API endpoints',
      'Create plugins/extensions',
      'Performance improvements',
    ],
  },
  {
    name: 'Code Review',
    description: 'Review others\' pull requests',
    difficulty: 'intermediate',
    impact: 'medium',
    examples: [
      'Review PR code quality',
      'Suggest improvements',
      'Test PR changes',
      'Provide feedback',
    ],
  },
  {
    name: 'Issue Triage',
    description: 'Help organize and respond to issues',
    difficulty: 'beginner',
    impact: 'medium',
    examples: [
      'Reproduce reported bugs',
      'Add labels to issues',
      'Ask clarifying questions',
      'Link related issues',
    ],
  },
];

// ============================================
// 2. Finding Projects
// ============================================

interface ProjectFinder {
  source: string;
  url: string;
  description: string;
  tips: string[];
}

const PROJECT_FINDERS: ProjectFinder[] = [
  {
    source: 'GitHub Topics',
    url: 'https://github.com/topics/testing',
    description: 'Browse projects by topic',
    tips: [
      'Search for "playwright", "testing", "automation"',
      'Filter by language',
      'Sort by recently updated',
    ],
  },
  {
    source: 'Good First Issues',
    url: 'https://goodfirstissues.com',
    description: 'Curated beginner-friendly issues',
    tips: [
      'Filter by language',
      'Look for detailed descriptions',
      'Check issue age',
    ],
  },
  {
    source: 'Up For Grabs',
    url: 'https://up-for-grabs.net',
    description: 'Projects with tasks for new contributors',
    tips: [
      'Browse by label',
      'Check project activity',
      'Read contribution guidelines',
    ],
  },
  {
    source: 'First Timers Only',
    url: 'https://www.firsttimersonly.com',
    description: 'Resources for first-time contributors',
    tips: [
      'Follow the guides',
      'Start with documentation',
      'Join community channels',
    ],
  },
];

// ============================================
// 3. Testing-Related Projects
// ============================================

interface TestingProject {
  name: string;
  url: string;
  description: string;
  contributionAreas: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const TESTING_PROJECTS: TestingProject[] = [
  {
    name: 'Playwright',
    url: 'https://github.com/microsoft/playwright',
    description: 'Browser automation library',
    contributionAreas: ['Documentation', 'Bug fixes', 'Tests', 'Examples'],
    difficulty: 'intermediate',
  },
  {
    name: 'Testing Library',
    url: 'https://github.com/testing-library',
    description: 'Simple testing utilities',
    contributionAreas: ['Documentation', 'Bug fixes', 'New matchers'],
    difficulty: 'intermediate',
  },
  {
    name: 'Jest',
    url: 'https://github.com/facebook/jest',
    description: 'JavaScript testing framework',
    contributionAreas: ['Documentation', 'Bug fixes', 'Plugins'],
    difficulty: 'advanced',
  },
  {
    name: 'Cypress',
    url: 'https://github.com/cypress-io/cypress',
    description: 'E2E testing framework',
    contributionAreas: ['Documentation', 'Bug fixes', 'Examples'],
    difficulty: 'intermediate',
  },
  {
    name: 'Awesome Testing',
    url: 'https://github.com/TheJambo/awesome-testing',
    description: 'Curated testing resources',
    contributionAreas: ['Add resources', 'Fix links', 'Organize'],
    difficulty: 'beginner',
  },
];

// ============================================
// 4. PR Best Practices
// ============================================

interface PRBestPractice {
  category: string;
  practices: string[];
}

const PR_BEST_PRACTICES: PRBestPractice[] = [
  {
    category: 'Before Starting',
    practices: [
      'Read CONTRIBUTING.md',
      'Check if issue is assigned',
      'Comment on issue to claim it',
      'Fork and clone the repo',
      'Set up development environment',
    ],
  },
  {
    category: 'Writing Code',
    practices: [
      'Create a feature branch',
      'Follow code style guidelines',
      'Write tests for changes',
      'Keep changes focused',
      'Commit with clear messages',
    ],
  },
  {
    category: 'Creating PR',
    practices: [
      'Write descriptive title',
      'Reference related issues',
      'Explain what and why',
      'Add screenshots if UI changes',
      'Request review from maintainers',
    ],
  },
  {
    category: 'After Submitting',
    practices: [
      'Respond to feedback promptly',
      'Make requested changes',
      'Be patient and respectful',
      'Thank reviewers',
      'Celebrate when merged!',
    ],
  },
];

// ============================================
// 5. PR Template
// ============================================

const PR_TEMPLATE = `## Description

Brief description of what this PR does.

## Related Issue

Fixes #(issue number)

## Type of Change

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## How Has This Been Tested?

Describe the tests you ran to verify your changes.

- [ ] Unit tests
- [ ] Integration tests
- [ ] Manual testing

## Checklist

- [ ] My code follows the project's style guidelines
- [ ] I have performed a self-review of my code
- [ ] I have commented my code where necessary
- [ ] I have updated the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix/feature works
- [ ] All tests pass locally
`;

// ============================================
// 6. Contribution Tracker
// ============================================

interface Contribution {
  project: string;
  type: string;
  prUrl: string;
  status: 'open' | 'merged' | 'closed';
  date: Date;
  description: string;
}

class ContributionTracker {
  private contributions: Contribution[] = [];

  add(contribution: Contribution): void {
    this.contributions.push(contribution);
  }

  getStats(): {
    total: number;
    merged: number;
    projects: number;
    byType: Map<string, number>;
  } {
    const byType = new Map<string, number>();

    this.contributions.forEach(c => {
      byType.set(c.type, (byType.get(c.type) || 0) + 1);
    });

    const projects = new Set(this.contributions.map(c => c.project));

    return {
      total: this.contributions.length,
      merged: this.contributions.filter(c => c.status === 'merged').length,
      projects: projects.size,
      byType,
    };
  }

  generateSummary(): string {
    const stats = this.getStats();
    const lines: string[] = [];

    lines.push('# Open Source Contributions\n');
    lines.push(`**Total PRs:** ${stats.total}`);
    lines.push(`**Merged:** ${stats.merged}`);
    lines.push(`**Projects:** ${stats.projects}\n`);

    lines.push('## By Type\n');
    stats.byType.forEach((count, type) => {
      lines.push(`- ${type}: ${count}`);
    });

    lines.push('\n## Recent Contributions\n');
    this.contributions.slice(-5).forEach(c => {
      lines.push(`- [${c.project}](${c.prUrl}) - ${c.description}`);
    });

    return lines.join('\n');
  }
}

// ============================================
// 7. Example Usage
// ============================================

function exampleOpenSource(): void {
  console.log('='.repeat(60));
  console.log('🌟 OPEN SOURCE CONTRIBUTIONS');
  console.log('='.repeat(60));

  // 1. Contribution types
  console.log('\n1️⃣ Contribution Types:\n');
  CONTRIBUTION_TYPES.slice(0, 4).forEach(t =>
    console.log(`   ${t.name} (${t.difficulty}): ${t.impact} impact`)
  );

  // 2. Finding projects
  console.log('\n2️⃣ Where to Find Projects:\n');
  PROJECT_FINDERS.forEach(p =>
    console.log(`   ${p.source}: ${p.url}`)
  );

  // 3. Testing projects
  console.log('\n3️⃣ Testing-Related Projects:\n');
  TESTING_PROJECTS.slice(0, 3).forEach(p =>
    console.log(`   ${p.name}: ${p.description}`)
  );

  // 4. PR best practices
  console.log('\n4️⃣ PR Best Practices:\n');
  PR_BEST_PRACTICES[2].practices.slice(0, 3).forEach(p =>
    console.log(`   ✓ ${p}`)
  );

  // 5. Track contributions
  console.log('\n5️⃣ Contribution Tracking:\n');
  const tracker = new ContributionTracker();
  tracker.add({
    project: 'playwright',
    type: 'Documentation',
    prUrl: 'https://github.com/microsoft/playwright/pull/123',
    status: 'merged',
    date: new Date(),
    description: 'Fixed typo in API docs',
  });
  tracker.add({
    project: 'testing-library',
    type: 'Bug Fix',
    prUrl: 'https://github.com/testing-library/react/pull/456',
    status: 'merged',
    date: new Date(),
    description: 'Fixed async query timeout',
  });

  const stats = tracker.getStats();
  console.log(`   Total: ${stats.total}, Merged: ${stats.merged}`);
}

// Run example
exampleOpenSource();

/**
 * EXERCISE:
 * 1. Find a beginner-friendly project
 * 2. Read contribution guidelines
 * 3. Pick an issue to work on
 * 4. Submit your first PR
 * 5. Track your contributions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do I start contributing?
 * A1: Start with documentation fixes or
 *     "good first issue" labels. Read the
 *     CONTRIBUTING.md file first.
 *
 * Q2: What if my PR gets rejected?
 * A2: Don't take it personally. Ask for
 *     feedback, learn from it, and try
 *     again. Rejection is part of learning.
 */

/**
 * LEARNING:
 * - Start small with documentation
 * - Read contribution guidelines
 * - Be patient and respectful
 * - Track your contributions
 *
 * ONE LINER:
 * "Open source is the best way to learn from the best."
 */

export { ContributionTracker, CONTRIBUTION_TYPES, TESTING_PROJECTS, PR_BEST_PRACTICES };
