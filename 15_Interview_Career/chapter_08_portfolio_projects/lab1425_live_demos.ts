/**
 * Lab 1425: Creating Live Demos for Your Portfolio
 *
 * CONCEPT:
 * Live demos make your projects tangible and impressive. They allow
 * recruiters and hiring managers to see your work in action without
 * cloning repos or setting up environments.
 *
 * BULLET POINTS:
 * - Demo hosting options
 * - Interactive examples
 * - Video walkthroughs
 * - Sandbox environments
 * - CI/CD integration
 *
 * EXAMPLES:
 * - GitHub Pages demo
 * - Vercel deployment
 * - Video recordings
 */

// ============================================
// 1. Demo Types
// ============================================

interface DemoType {
  name: string;
  description: string;
  platforms: string[];
  pros: string[];
  cons: string[];
  bestFor: string;
}

const DEMO_TYPES: DemoType[] = [
  {
    name: 'Static Site Demo',
    description: 'Host documentation and reports on static hosting',
    platforms: ['GitHub Pages', 'Netlify', 'Vercel'],
    pros: ['Free hosting', 'Easy setup', 'Always available'],
    cons: ['No backend', 'Static content only'],
    bestFor: 'Test reports, documentation, dashboards',
  },
  {
    name: 'Video Walkthrough',
    description: 'Recorded demo showing the project in action',
    platforms: ['YouTube', 'Loom', 'Vimeo'],
    pros: ['Shows real usage', 'No hosting needed', 'Shareable'],
    cons: ['Gets outdated', 'Time to create'],
    bestFor: 'Complex frameworks, CLI tools',
  },
  {
    name: 'Interactive Sandbox',
    description: 'Live coding environment for trying code',
    platforms: ['CodeSandbox', 'StackBlitz', 'Replit'],
    pros: ['Interactive', 'No setup needed', 'Editable'],
    cons: ['Limited resources', 'May have restrictions'],
    bestFor: 'Libraries, utilities, small demos',
  },
  {
    name: 'CI/CD Pipeline Demo',
    description: 'Show automated tests running in CI',
    platforms: ['GitHub Actions', 'GitLab CI', 'CircleCI'],
    pros: ['Shows real workflow', 'Always current', 'Professional'],
    cons: ['Requires understanding CI', 'May have costs'],
    bestFor: 'Test frameworks, automation projects',
  },
  {
    name: 'Docker Demo',
    description: 'Containerized demo for easy local running',
    platforms: ['Docker Hub', 'GitHub Container Registry'],
    pros: ['Consistent environment', 'Easy to run', 'Professional'],
    cons: ['Requires Docker knowledge', 'Resource intensive'],
    bestFor: 'Complex setups, multi-service projects',
  },
];

// ============================================
// 2. Demo Checklist
// ============================================

interface DemoChecklist {
  category: string;
  items: ChecklistItem[];
}

interface ChecklistItem {
  item: string;
  required: boolean;
  tips: string;
}

const DEMO_CHECKLIST: DemoChecklist[] = [
  {
    category: 'Preparation',
    items: [
      { item: 'Clean, working code', required: true, tips: 'Test everything before demo' },
      { item: 'Sample data ready', required: true, tips: 'Use realistic but safe data' },
      { item: 'Environment configured', required: true, tips: 'No hardcoded secrets' },
      { item: 'Backup plan', required: false, tips: 'Have screenshots if live fails' },
    ],
  },
  {
    category: 'Content',
    items: [
      { item: 'Clear introduction', required: true, tips: 'Explain what and why' },
      { item: 'Key features highlighted', required: true, tips: 'Focus on unique aspects' },
      { item: 'Real-world scenario', required: true, tips: 'Show practical usage' },
      { item: 'Error handling shown', required: false, tips: 'Demonstrate robustness' },
    ],
  },
  {
    category: 'Presentation',
    items: [
      { item: 'Good audio quality', required: true, tips: 'Use external mic if possible' },
      { item: 'Clear screen recording', required: true, tips: '1080p minimum' },
      { item: 'Appropriate pace', required: true, tips: 'Not too fast, not too slow' },
      { item: 'Captions/subtitles', required: false, tips: 'Improves accessibility' },
    ],
  },
];

// ============================================
// 3. GitHub Pages Setup
// ============================================

interface GitHubPagesConfig {
  branch: string;
  folder: string;
  customDomain?: string;
  workflow: string;
}

const GITHUB_PAGES_WORKFLOW = `name: Deploy Demo

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Generate report
        run: npm run report

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: \${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./reports
`;

class GitHubPagesSetup {
  generateConfig(): GitHubPagesConfig {
    return {
      branch: 'gh-pages',
      folder: '/reports',
      workflow: GITHUB_PAGES_WORKFLOW,
    };
  }

  generateIndexHtml(projectName: string, reports: string[]): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} - Test Reports</title>
  <style>
    body { font-family: system-ui; max-width: 800px; margin: 0 auto; padding: 2rem; }
    h1 { color: #333; }
    .report-list { list-style: none; padding: 0; }
    .report-list li { padding: 1rem; margin: 0.5rem 0; background: #f5f5f5; border-radius: 8px; }
    .report-list a { color: #0066cc; text-decoration: none; }
    .report-list a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <h1>📊 ${projectName}</h1>
  <p>Test automation reports and demos</p>
  <h2>Reports</h2>
  <ul class="report-list">
    ${reports.map(r => `<li><a href="${r}">${r}</a></li>`).join('\n    ')}
  </ul>
</body>
</html>`;
  }
}

// ============================================
// 4. Video Demo Script
// ============================================

interface VideoScript {
  section: string;
  duration: string;
  content: string[];
  visuals: string;
}

const VIDEO_DEMO_TEMPLATE: VideoScript[] = [
  {
    section: 'Introduction',
    duration: '30 seconds',
    content: [
      'Greet viewers',
      'State project name',
      'Brief problem statement',
      'What you will show',
    ],
    visuals: 'Title slide or project README',
  },
  {
    section: 'Project Overview',
    duration: '1 minute',
    content: [
      'Project structure',
      'Key technologies',
      'Architecture overview',
      'Main features',
    ],
    visuals: 'Code editor with folder structure',
  },
  {
    section: 'Live Demo',
    duration: '3-5 minutes',
    content: [
      'Run the tests',
      'Show test execution',
      'Highlight key features',
      'Show reports/output',
    ],
    visuals: 'Terminal and browser',
  },
  {
    section: 'Code Walkthrough',
    duration: '2-3 minutes',
    content: [
      'Key code sections',
      'Design patterns used',
      'Interesting solutions',
      'Configuration options',
    ],
    visuals: 'Code editor with highlights',
  },
  {
    section: 'Conclusion',
    duration: '30 seconds',
    content: [
      'Summarize key points',
      'Future improvements',
      'Call to action (star, fork)',
      'Thank viewers',
    ],
    visuals: 'GitHub repo page',
  },
];

class VideoScriptGenerator {
  generate(projectName: string, features: string[]): string {
    const lines: string[] = [];

    lines.push(`# ${projectName} - Demo Script\n`);
    lines.push(`Total Duration: ~8 minutes\n`);

    VIDEO_DEMO_TEMPLATE.forEach((section, i) => {
      lines.push(`## ${i + 1}. ${section.section} (${section.duration})\n`);
      lines.push(`**Visuals:** ${section.visuals}\n`);
      lines.push('**Script:**');
      section.content.forEach(c => lines.push(`- ${c}`));
      lines.push('');
    });

    lines.push('## Key Features to Highlight\n');
    features.forEach(f => lines.push(`- ${f}`));

    return lines.join('\n');
  }
}

// ============================================
// 5. Demo Quality Checker
// ============================================

interface DemoQuality {
  score: number;
  issues: string[];
  suggestions: string[];
}

class DemoQualityChecker {
  check(demo: {
    hasLiveUrl: boolean;
    hasVideo: boolean;
    hasScreenshots: boolean;
    hasInstructions: boolean;
    isWorking: boolean;
    lastUpdated: Date;
  }): DemoQuality {
    const issues: string[] = [];
    const suggestions: string[] = [];
    let score = 0;

    // Live URL
    if (demo.hasLiveUrl) {
      score += 30;
    } else {
      issues.push('No live demo URL');
      suggestions.push('Deploy to GitHub Pages or Vercel');
    }

    // Video
    if (demo.hasVideo) {
      score += 25;
    } else {
      suggestions.push('Add a video walkthrough');
    }

    // Screenshots
    if (demo.hasScreenshots) {
      score += 15;
    } else {
      issues.push('No screenshots in README');
      suggestions.push('Add screenshots showing key features');
    }

    // Instructions
    if (demo.hasInstructions) {
      score += 15;
    } else {
      issues.push('Missing setup instructions');
    }

    // Working
    if (demo.isWorking) {
      score += 10;
    } else {
      issues.push('Demo is not working');
    }

    // Recent
    const monthsOld = (Date.now() - demo.lastUpdated.getTime()) / (1000 * 60 * 60 * 24 * 30);
    if (monthsOld < 3) {
      score += 5;
    } else {
      suggestions.push('Update demo to show recent activity');
    }

    return { score, issues, suggestions };
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleLiveDemos(): void {
  console.log('='.repeat(60));
  console.log('🎬 CREATING LIVE DEMOS');
  console.log('='.repeat(60));

  // 1. Demo types
  console.log('\n1️⃣ Demo Types:\n');
  DEMO_TYPES.slice(0, 3).forEach(d =>
    console.log(`   ${d.name}: ${d.bestFor}`)
  );

  // 2. GitHub Pages setup
  console.log('\n2️⃣ GitHub Pages Setup:\n');
  const ghPages = new GitHubPagesSetup();
  const config = ghPages.generateConfig();
  console.log(`   Branch: ${config.branch}`);
  console.log(`   Folder: ${config.folder}`);

  // 3. Video script
  console.log('\n3️⃣ Video Script Sections:\n');
  VIDEO_DEMO_TEMPLATE.forEach(s =>
    console.log(`   ${s.section}: ${s.duration}`)
  );

  // 4. Quality check
  console.log('\n4️⃣ Demo Quality Check:\n');
  const checker = new DemoQualityChecker();
  const quality = checker.check({
    hasLiveUrl: true,
    hasVideo: false,
    hasScreenshots: true,
    hasInstructions: true,
    isWorking: true,
    lastUpdated: new Date(),
  });

  console.log(`   Score: ${quality.score}/100`);
  if (quality.suggestions.length > 0) {
    console.log('\n   Suggestions:');
    quality.suggestions.forEach(s => console.log(`   → ${s}`));
  }
}

// Run example
exampleLiveDemos();

/**
 * EXERCISE:
 * 1. Deploy a project to GitHub Pages
 * 2. Record a video walkthrough
 * 3. Create interactive sandbox
 * 4. Add screenshots to README
 * 5. Set up auto-deployment
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the best way to demo a test framework?
 * A1: Combination of live CI runs, video walkthrough,
 *     and deployed test reports. Show real tests
 *     running against a sample application.
 *
 * Q2: How long should a demo video be?
 * A2: 5-10 minutes is ideal. Long enough to show
 *     value, short enough to maintain attention.
 *     Include timestamps for navigation.
 */

/**
 * LEARNING:
 * - Live demos make projects tangible
 * - Multiple demo formats reach more people
 * - Keep demos updated and working
 * - Quality matters more than quantity
 *
 * ONE LINER:
 * "Show, don't just tell - live demos prove your skills."
 */

export { GitHubPagesSetup, VideoScriptGenerator, DemoQualityChecker, DEMO_TYPES };
