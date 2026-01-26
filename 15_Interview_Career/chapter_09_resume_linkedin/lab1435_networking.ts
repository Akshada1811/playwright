/**
 * Lab 1435: Professional Networking for QA Engineers
 *
 * CONCEPT:
 * Most jobs are filled through networking, not job boards. Building
 * genuine professional relationships opens doors to opportunities,
 * mentorship, and career growth that you won't find elsewhere.
 *
 * BULLET POINTS:
 * - Building your network
 * - Online networking
 * - In-person events
 * - Maintaining relationships
 * - Asking for referrals
 *
 * EXAMPLES:
 * - Connection request templates
 * - Follow-up messages
 * - Networking strategies
 */

// ============================================
// 1. Networking Channels
// ============================================

interface NetworkingChannel {
  name: string;
  description: string;
  tips: string[];
  frequency: string;
  effort: 'low' | 'medium' | 'high';
}

const NETWORKING_CHANNELS: NetworkingChannel[] = [
  {
    name: 'LinkedIn',
    description: 'Professional social network',
    tips: [
      'Engage with posts daily',
      'Share valuable content weekly',
      'Send personalized connection requests',
      'Join relevant groups',
    ],
    frequency: 'Daily',
    effort: 'low',
  },
  {
    name: 'Tech Meetups',
    description: 'Local technology events',
    tips: [
      'Attend regularly',
      'Ask questions during talks',
      'Exchange contact info',
      'Follow up within 48 hours',
    ],
    frequency: 'Monthly',
    effort: 'medium',
  },
  {
    name: 'Conferences',
    description: 'Industry conferences and summits',
    tips: [
      'Plan who to meet beforehand',
      'Attend workshops and networking sessions',
      'Take notes on conversations',
      'Connect on LinkedIn same day',
    ],
    frequency: 'Quarterly',
    effort: 'high',
  },
  {
    name: 'Online Communities',
    description: 'Slack, Discord, forums',
    tips: [
      'Be helpful, answer questions',
      'Share your knowledge',
      'Build reputation over time',
      'Don\'t just lurk',
    ],
    frequency: 'Weekly',
    effort: 'low',
  },
  {
    name: 'Open Source',
    description: 'Contributing to projects',
    tips: [
      'Contribute to testing tools',
      'Engage with maintainers',
      'Build relationships through PRs',
      'Join project communities',
    ],
    frequency: 'Weekly',
    effort: 'medium',
  },
];

// ============================================
// 2. Connection Request Templates
// ============================================

interface MessageTemplate {
  scenario: string;
  template: string;
  tips: string[];
}

const CONNECTION_TEMPLATES: MessageTemplate[] = [
  {
    scenario: 'After meeting at event',
    template: `Hi [Name],

Great meeting you at [Event] yesterday! I enjoyed our conversation about [Topic].

I'd love to stay connected and continue the discussion about [Specific Point].

Best,
[Your Name]`,
    tips: ['Send within 24 hours', 'Reference specific conversation', 'Be genuine'],
  },
  {
    scenario: 'Cold outreach to someone you admire',
    template: `Hi [Name],

I've been following your work on [Project/Content] and really appreciate your insights on [Topic].

I'm a [Your Role] working on [Your Focus], and I'd love to connect and learn from your experience.

Best,
[Your Name]`,
    tips: ['Be specific about what you admire', 'Don\'t ask for anything immediately', 'Keep it short'],
  },
  {
    scenario: 'Asking for informational interview',
    template: `Hi [Name],

I'm exploring opportunities in [Area] and noticed your impressive background in [Their Specialty].

Would you have 15-20 minutes for a quick call? I'd love to learn about your journey and any advice you might have.

I'm happy to work around your schedule.

Best,
[Your Name]`,
    tips: ['Be specific about time ask', 'Make it easy to say yes', 'Offer flexibility'],
  },
  {
    scenario: 'Reconnecting with old contact',
    template: `Hi [Name],

It's been a while since we connected at [Where/When]. I hope you're doing well!

I saw your recent [Post/Achievement] and wanted to reach out. I'm currently [Your Situation] and thought of you.

Would love to catch up sometime.

Best,
[Your Name]`,
    tips: ['Reference how you know them', 'Mention something recent about them', 'Be warm'],
  },
];

// ============================================
// 3. Networking Tracker
// ============================================

interface Contact {
  name: string;
  company: string;
  role: string;
  howMet: string;
  lastContact: Date;
  notes: string;
  followUpDate?: Date;
}

class NetworkingTracker {
  private contacts: Contact[] = [];

  addContact(contact: Contact): void {
    this.contacts.push(contact);
  }

  getContactsDueForFollowUp(): Contact[] {
    const now = new Date();
    return this.contacts.filter(c => {
      if (!c.followUpDate) return false;
      return c.followUpDate <= now;
    });
  }

  getStaleContacts(monthsThreshold: number): Contact[] {
    const threshold = new Date();
    threshold.setMonth(threshold.getMonth() - monthsThreshold);

    return this.contacts.filter(c => c.lastContact < threshold);
  }

  getStats(): {
    total: number;
    byCompany: Map<string, number>;
    needsFollowUp: number;
  } {
    const byCompany = new Map<string, number>();
    this.contacts.forEach(c => {
      byCompany.set(c.company, (byCompany.get(c.company) || 0) + 1);
    });

    return {
      total: this.contacts.length,
      byCompany,
      needsFollowUp: this.getContactsDueForFollowUp().length,
    };
  }
}

// ============================================
// 4. Networking Best Practices
// ============================================

interface NetworkingPractice {
  practice: string;
  why: string;
  how: string;
}

const NETWORKING_PRACTICES: NetworkingPractice[] = [
  {
    practice: 'Give before you ask',
    why: 'Builds goodwill and genuine relationships',
    how: 'Share resources, make introductions, offer help first',
  },
  {
    practice: 'Be specific in asks',
    why: 'Makes it easy for people to help you',
    how: '"Can you introduce me to X?" vs "Can you help me find a job?"',
  },
  {
    practice: 'Follow up consistently',
    why: 'Relationships need nurturing',
    how: 'Set reminders to check in every 2-3 months',
  },
  {
    practice: 'Be genuinely curious',
    why: 'People enjoy talking about themselves',
    how: 'Ask thoughtful questions, listen actively',
  },
  {
    practice: 'Add value in every interaction',
    why: 'Makes you memorable and worth knowing',
    how: 'Share articles, insights, or connections',
  },
  {
    practice: 'Keep track of details',
    why: 'Shows you care and remember',
    how: 'Note personal details, follow up on things they mentioned',
  },
];

// ============================================
// 5. QA-Specific Communities
// ============================================

interface Community {
  name: string;
  platform: string;
  url: string;
  focus: string;
  activity: 'high' | 'medium' | 'low';
}

const QA_COMMUNITIES: Community[] = [
  {
    name: 'Ministry of Testing',
    platform: 'Community',
    url: 'https://www.ministryoftesting.com',
    focus: 'All things testing',
    activity: 'high',
  },
  {
    name: 'Test Automation University',
    platform: 'Learning + Community',
    url: 'https://testautomationu.applitools.com',
    focus: 'Test automation learning',
    activity: 'high',
  },
  {
    name: 'r/QualityAssurance',
    platform: 'Reddit',
    url: 'https://reddit.com/r/QualityAssurance',
    focus: 'QA discussions',
    activity: 'medium',
  },
  {
    name: 'Testing Community Slack',
    platform: 'Slack',
    url: 'Various',
    focus: 'Real-time discussions',
    activity: 'high',
  },
  {
    name: 'Playwright Discord',
    platform: 'Discord',
    url: 'https://aka.ms/playwright/discord',
    focus: 'Playwright-specific help',
    activity: 'high',
  },
];

// ============================================
// 6. Referral Request Template
// ============================================

const REFERRAL_TEMPLATE = `Hi [Name],

I hope you're doing well! I wanted to reach out because I noticed [Company] has an opening for [Role] that seems like a great fit for my background.

Given my experience with [Relevant Skills/Experience], I believe I could contribute significantly to the team.

Would you be comfortable referring me for this position? I've attached my resume for reference, and I'm happy to provide any additional information that would be helpful.

I completely understand if you're not able to, and I appreciate you considering it either way.

Best,
[Your Name]`;

// ============================================
// 7. Example Usage
// ============================================

function exampleNetworking(): void {
  console.log('='.repeat(60));
  console.log('🤝 PROFESSIONAL NETWORKING');
  console.log('='.repeat(60));

  // 1. Networking channels
  console.log('\n1️⃣ Networking Channels:\n');
  NETWORKING_CHANNELS.slice(0, 4).forEach(c =>
    console.log(`   ${c.name} (${c.frequency}): ${c.effort} effort`)
  );

  // 2. Best practices
  console.log('\n2️⃣ Best Practices:\n');
  NETWORKING_PRACTICES.slice(0, 3).forEach(p =>
    console.log(`   ✓ ${p.practice}`)
  );

  // 3. QA communities
  console.log('\n3️⃣ QA Communities:\n');
  QA_COMMUNITIES.slice(0, 3).forEach(c =>
    console.log(`   ${c.name} (${c.platform})`)
  );

  // 4. Tracker demo
  console.log('\n4️⃣ Network Tracking:\n');
  const tracker = new NetworkingTracker();
  tracker.addContact({
    name: 'Jane Smith',
    company: 'Tech Corp',
    role: 'Engineering Manager',
    howMet: 'QA Meetup',
    lastContact: new Date(),
    notes: 'Interested in Playwright',
  });
  tracker.addContact({
    name: 'John Doe',
    company: 'StartupXYZ',
    role: 'SDET Lead',
    howMet: 'LinkedIn',
    lastContact: new Date(),
    notes: 'Building new team',
  });

  const stats = tracker.getStats();
  console.log(`   Total contacts: ${stats.total}`);
  console.log(`   Companies: ${stats.byCompany.size}`);

  // 5. Connection template
  console.log('\n5️⃣ Connection Request Template:\n');
  console.log(CONNECTION_TEMPLATES[0].template.split('\n').slice(0, 4).map(l => `   ${l}`).join('\n'));
}

// Run example
exampleNetworking();

/**
 * EXERCISE:
 * 1. Audit your current network
 * 2. Join 2 QA communities
 * 3. Send 5 personalized connection requests
 * 4. Attend a local meetup
 * 5. Set up a networking tracker
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do I network if I'm introverted?
 * A1: Start online where you can think before
 *     responding. Focus on 1-on-1 conversations
 *     rather than large groups. Quality > quantity.
 *
 * Q2: When should I ask for a referral?
 * A2: After building a genuine relationship.
 *     Don't ask on first contact. Ideally after
 *     you've provided value to them first.
 */

/**
 * LEARNING:
 * - Most jobs come through networking
 * - Give before you ask
 * - Consistency beats intensity
 * - Track and nurture relationships
 *
 * ONE LINER:
 * "Your network is your net worth."
 */

export { NetworkingTracker, NETWORKING_CHANNELS, CONNECTION_TEMPLATES, QA_COMMUNITIES };
