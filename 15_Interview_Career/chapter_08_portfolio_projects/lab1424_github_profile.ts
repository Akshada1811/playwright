/**
 * Lab 1424: Optimizing Your GitHub Profile
 *
 * CONCEPT:
 * Your GitHub profile is often the first thing recruiters see.
 * A well-optimized profile with a professional README, pinned
 * repositories, and consistent activity makes a strong impression.
 *
 * BULLET POINTS:
 * - Profile README
 * - Pinned repositories
 * - Contribution graph
 * - Repository organization
 * - Professional presentation
 *
 * EXAMPLES:
 * - Profile README template
 * - Repository naming
 * - Activity optimization
 */

// ============================================
// 1. Profile README Template
// ============================================

interface ProfileSection {
  name: string;
  description: string;
  template: string;
}

const PROFILE_README_SECTIONS: ProfileSection[] = [
  {
    name: 'Header',
    description: 'Introduction and greeting',
    template: `# Hi there, I'm [Your Name] 👋

## 🚀 Test Automation Engineer | SDET

Passionate about building reliable, scalable test automation solutions.`,
  },
  {
    name: 'About Me',
    description: 'Brief professional summary',
    template: `### About Me

- 🔭 Currently working on **E2E testing frameworks**
- 🌱 Learning **AI-powered testing** and **performance engineering**
- 💬 Ask me about **Playwright, TypeScript, CI/CD**
- 📫 Reach me at: **your.email@example.com**`,
  },
  {
    name: 'Tech Stack',
    description: 'Technologies and tools',
    template: `### 🛠️ Tech Stack

**Testing:**
![Playwright](https://img.shields.io/badge/-Playwright-2EAD33?style=flat&logo=playwright)
![Cypress](https://img.shields.io/badge/-Cypress-17202C?style=flat&logo=cypress)
![Jest](https://img.shields.io/badge/-Jest-C21325?style=flat&logo=jest)

**Languages:**
![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/-JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/-Python-3776AB?style=flat&logo=python&logoColor=white)

**CI/CD:**
![GitHub Actions](https://img.shields.io/badge/-GitHub_Actions-2088FF?style=flat&logo=github-actions&logoColor=white)
![Jenkins](https://img.shields.io/badge/-Jenkins-D24939?style=flat&logo=jenkins&logoColor=white)`,
  },
  {
    name: 'Featured Projects',
    description: 'Highlight best work',
    template: `### 📌 Featured Projects

| Project | Description | Tech |
|---------|-------------|------|
| [playwright-framework](link) | E2E testing framework | Playwright, TS |
| [api-test-suite](link) | API testing with Pact | Node.js, Pact |
| [visual-regression](link) | Screenshot comparison | Playwright |`,
  },
  {
    name: 'Stats',
    description: 'GitHub statistics',
    template: `### 📊 GitHub Stats

![GitHub Stats](https://github-readme-stats.vercel.app/api?username=yourusername&show_icons=true&theme=dark)

![Top Languages](https://github-readme-stats.vercel.app/api/top-langs/?username=yourusername&layout=compact&theme=dark)`,
  },
  {
    name: 'Connect',
    description: 'Social links',
    template: `### 🤝 Connect

[![LinkedIn](https://img.shields.io/badge/-LinkedIn-0A66C2?style=flat&logo=linkedin)](https://linkedin.com/in/yourprofile)
[![Twitter](https://img.shields.io/badge/-Twitter-1DA1F2?style=flat&logo=twitter&logoColor=white)](https://twitter.com/yourhandle)
[![Blog](https://img.shields.io/badge/-Blog-FF5722?style=flat&logo=blogger&logoColor=white)](https://yourblog.com)`,
  },
];

// ============================================
// 2. Repository Best Practices
// ============================================

interface RepoBestPractice {
  category: string;
  practices: Practice[];
}

interface Practice {
  name: string;
  description: string;
  example: string;
  impact: 'high' | 'medium' | 'low';
}

const REPO_BEST_PRACTICES: RepoBestPractice[] = [
  {
    category: 'Naming',
    practices: [
      {
        name: 'Descriptive names',
        description: 'Use clear, descriptive repository names',
        example: 'playwright-e2e-framework (not: test-project)',
        impact: 'high',
      },
      {
        name: 'Consistent format',
        description: 'Use kebab-case for all repos',
        example: 'api-contract-testing, visual-regression-tool',
        impact: 'medium',
      },
      {
        name: 'Include tech stack',
        description: 'Mention key technology in name',
        example: 'playwright-typescript-starter',
        impact: 'medium',
      },
    ],
  },
  {
    category: 'Description',
    practices: [
      {
        name: 'Clear description',
        description: 'Write a concise, informative description',
        example: 'E2E testing framework with Playwright, TypeScript, and CI/CD',
        impact: 'high',
      },
      {
        name: 'Add topics',
        description: 'Use relevant topics/tags',
        example: 'playwright, testing, typescript, automation',
        impact: 'high',
      },
      {
        name: 'Website link',
        description: 'Link to demo or documentation',
        example: 'https://your-docs-site.com',
        impact: 'medium',
      },
    ],
  },
  {
    category: 'Content',
    practices: [
      {
        name: 'Quality README',
        description: 'Comprehensive README with examples',
        example: 'See README template in previous lab',
        impact: 'high',
      },
      {
        name: 'License file',
        description: 'Include appropriate license',
        example: 'MIT, Apache 2.0',
        impact: 'medium',
      },
      {
        name: 'Contributing guide',
        description: 'Guide for contributors',
        example: 'CONTRIBUTING.md',
        impact: 'low',
      },
    ],
  },
];

// ============================================
// 3. Profile Analyzer
// ============================================

interface ProfileAnalysis {
  score: number;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}

interface GitHubProfile {
  username: string;
  hasProfileReadme: boolean;
  pinnedRepos: number;
  totalRepos: number;
  publicRepos: number;
  contributionsLastYear: number;
  followers: number;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
}

class ProfileAnalyzer {
  analyze(profile: GitHubProfile): ProfileAnalysis {
    const strengths: string[] = [];
    const improvements: string[] = [];
    const recommendations: string[] = [];
    let score = 0;

    // Profile README
    if (profile.hasProfileReadme) {
      strengths.push('Has profile README');
      score += 20;
    } else {
      improvements.push('Add a profile README');
    }

    // Pinned repos
    if (profile.pinnedRepos >= 4) {
      strengths.push('Good number of pinned repos');
      score += 15;
    } else if (profile.pinnedRepos > 0) {
      improvements.push('Pin more repositories (aim for 4-6)');
      score += 5;
    } else {
      improvements.push('Pin your best repositories');
    }

    // Activity
    if (profile.contributionsLastYear >= 500) {
      strengths.push('Excellent contribution activity');
      score += 20;
    } else if (profile.contributionsLastYear >= 200) {
      strengths.push('Good contribution activity');
      score += 15;
    } else if (profile.contributionsLastYear >= 50) {
      improvements.push('Increase contribution frequency');
      score += 5;
    } else {
      improvements.push('More consistent contributions needed');
    }

    // Bio
    if (profile.bio && profile.bio.length > 20) {
      strengths.push('Has informative bio');
      score += 10;
    } else {
      improvements.push('Add a professional bio');
    }

    // Contact info
    if (profile.blog) {
      strengths.push('Has blog/website link');
      score += 10;
    } else {
      recommendations.push('Add a blog or portfolio link');
    }

    // Location
    if (profile.location) {
      score += 5;
    } else {
      recommendations.push('Add your location');
    }

    // Public repos
    if (profile.publicRepos >= 10) {
      strengths.push('Good number of public repos');
      score += 10;
    } else {
      improvements.push('Create more public repositories');
    }

    // Followers
    if (profile.followers >= 50) {
      strengths.push('Good follower count');
      score += 10;
    } else {
      recommendations.push('Engage with the community to grow followers');
    }

    return { score, strengths, improvements, recommendations };
  }
}

// ============================================
// 4. Contribution Strategies
// ============================================

interface ContributionStrategy {
  name: string;
  description: string;
  frequency: string;
  impact: string;
  tips: string[];
}

const CONTRIBUTION_STRATEGIES: ContributionStrategy[] = [
  {
    name: 'Daily Commits',
    description: 'Make small, meaningful commits daily',
    frequency: 'Daily',
    impact: 'Consistent green squares',
    tips: [
      'Work on personal projects',
      'Fix small bugs',
      'Update documentation',
      'Refactor code',
    ],
  },
  {
    name: 'Open Source',
    description: 'Contribute to open source projects',
    frequency: 'Weekly',
    impact: 'Shows collaboration skills',
    tips: [
      'Start with documentation fixes',
      'Look for "good first issue" labels',
      'Join testing-related projects',
      'Create useful tools',
    ],
  },
  {
    name: 'Project Sprints',
    description: 'Intensive work on specific projects',
    frequency: 'Monthly',
    impact: 'Shows deep work capability',
    tips: [
      'Plan 1-2 week sprints',
      'Focus on one project',
      'Document progress',
      'Share learnings',
    ],
  },
  {
    name: 'Learning in Public',
    description: 'Share what you learn',
    frequency: 'Weekly',
    impact: 'Builds reputation',
    tips: [
      'Create learning repos',
      'Write code examples',
      'Document solutions',
      'Share on social media',
    ],
  },
];

// ============================================
// 5. Profile README Generator
// ============================================

class ProfileReadmeGenerator {
  generate(info: {
    name: string;
    title: string;
    skills: string[];
    projects: { name: string; description: string; link: string }[];
    social: { platform: string; url: string }[];
  }): string {
    const lines: string[] = [];

    // Header
    lines.push(`# Hi there, I'm ${info.name} 👋\n`);
    lines.push(`## ${info.title}\n`);

    // Skills
    lines.push('### 🛠️ Skills\n');
    info.skills.forEach(skill => lines.push(`- ${skill}`));
    lines.push('');

    // Projects
    lines.push('### 📌 Featured Projects\n');
    lines.push('| Project | Description |');
    lines.push('|---------|-------------|');
    info.projects.forEach(p =>
      lines.push(`| [${p.name}](${p.link}) | ${p.description} |`)
    );
    lines.push('');

    // Social
    lines.push('### 🤝 Connect\n');
    info.social.forEach(s =>
      lines.push(`- [${s.platform}](${s.url})`)
    );

    return lines.join('\n');
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleGitHubProfile(): void {
  console.log('='.repeat(60));
  console.log('👤 OPTIMIZING YOUR GITHUB PROFILE');
  console.log('='.repeat(60));

  // 1. Profile sections
  console.log('\n1️⃣ Profile README Sections:\n');
  PROFILE_README_SECTIONS.slice(0, 4).forEach(s =>
    console.log(`   ✓ ${s.name}`)
  );

  // 2. Analyze profile
  console.log('\n2️⃣ Profile Analysis:\n');
  const analyzer = new ProfileAnalyzer();
  const sampleProfile: GitHubProfile = {
    username: 'testautomation-dev',
    hasProfileReadme: true,
    pinnedRepos: 4,
    totalRepos: 25,
    publicRepos: 15,
    contributionsLastYear: 350,
    followers: 45,
    bio: 'Test Automation Engineer | Playwright | TypeScript',
    company: 'Tech Company',
    location: 'San Francisco, CA',
    blog: 'https://myblog.dev',
  };

  const analysis = analyzer.analyze(sampleProfile);
  console.log(`   Score: ${analysis.score}/100`);
  console.log('\n   Strengths:');
  analysis.strengths.slice(0, 3).forEach(s => console.log(`   ✓ ${s}`));
  console.log('\n   Improvements:');
  analysis.improvements.slice(0, 2).forEach(i => console.log(`   → ${i}`));

  // 3. Contribution strategies
  console.log('\n3️⃣ Contribution Strategies:\n');
  CONTRIBUTION_STRATEGIES.slice(0, 2).forEach(s =>
    console.log(`   ${s.name}: ${s.frequency}`)
  );

  // 4. Generate README
  console.log('\n4️⃣ Generated Profile README:\n');
  const generator = new ProfileReadmeGenerator();
  const readme = generator.generate({
    name: 'John Doe',
    title: '🚀 Test Automation Engineer',
    skills: ['Playwright', 'TypeScript', 'CI/CD'],
    projects: [
      { name: 'e2e-framework', description: 'E2E testing', link: '#' },
    ],
    social: [
      { platform: 'LinkedIn', url: 'https://linkedin.com' },
    ],
  });

  console.log(readme.split('\n').slice(0, 8).map(l => `   ${l}`).join('\n'));
}

// Run example
exampleGitHubProfile();

/**
 * EXERCISE:
 * 1. Create your profile README
 * 2. Pin your best repositories
 * 3. Add topics to all repos
 * 4. Set up contribution schedule
 * 5. Engage with community
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How important is GitHub activity?
 * A1: Very important for technical roles.
 *     Consistent activity shows engagement.
 *     Quality matters more than quantity.
 *
 * Q2: What should I pin on my profile?
 * A2: Pin 4-6 of your best, most relevant
 *     projects. Include variety (E2E, API,
 *     tools) and ensure they're well-documented.
 */

/**
 * LEARNING:
 * - Profile README is your digital handshake
 * - Pinned repos showcase best work
 * - Consistent activity shows dedication
 * - Quality over quantity always
 *
 * ONE LINER:
 * "Your GitHub profile is your technical resume."
 */

export { ProfileAnalyzer, ProfileReadmeGenerator, PROFILE_README_SECTIONS };
