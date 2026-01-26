/**
 * Lab 1025: Conversational Test Bot Architecture
 *
 * CONCEPT:
 * A conversational test bot allows team members to run tests, check results,
 * and manage test automation through natural language commands in Slack, Teams,
 * or other chat platforms. This enables non-technical stakeholders to interact
 * with your test infrastructure.
 *
 * BULLET POINTS:
 * - Intent recognition: Understand what user wants (run tests, check status)
 * - Command parsing: Extract parameters from natural language
 * - Context management: Remember conversation state
 * - Response formatting: Return user-friendly messages
 * - Platform adapters: Support Slack, Teams, Discord
 *
 * EXAMPLES:
 * - "Run smoke tests on staging"
 * - "What's the status of the last build?"
 * - "Show me failed tests from today"
 */

// ============================================
// 1. Core Bot Architecture
// ============================================

interface BotMessage {
  text: string;
  user: string;
  channel: string;
  timestamp: Date;
  platform: 'slack' | 'teams' | 'discord' | 'cli';
}

interface BotResponse {
  text: string;
  attachments?: Array<{
    title: string;
    text: string;
    color?: string;
  }>;
  actions?: Array<{
    type: 'button';
    text: string;
    value: string;
  }>;
}

interface Intent {
  name: string;
  confidence: number;
  parameters: Record<string, string>;
}

// ============================================
// 2. Intent Recognition System
// ============================================

class IntentRecognizer {
  private patterns: Map<string, RegExp[]> = new Map();

  constructor() {
    this.registerIntents();
  }

  private registerIntents(): void {
    // Run tests intent
    this.patterns.set('run_tests', [
      /run\s+(.*?)\s*tests?\s*(?:on\s+)?(\w+)?/i,
      /execute\s+(.*?)\s*tests?\s*(?:on\s+)?(\w+)?/i,
      /start\s+(.*?)\s*tests?/i,
    ]);

    // Check status intent
    this.patterns.set('check_status', [
      /(?:what'?s?\s+)?(?:the\s+)?status\s+(?:of\s+)?(?:the\s+)?(?:last\s+)?(\w+)?/i,
      /how\s+(?:is|are|did)\s+(?:the\s+)?tests?\s+(?:doing|going|go)/i,
      /show\s+(?:me\s+)?(?:the\s+)?results?/i,
    ]);

    // Show failures intent
    this.patterns.set('show_failures', [
      /show\s+(?:me\s+)?failed\s+tests?/i,
      /what\s+(?:tests?\s+)?failed/i,
      /failures?\s+(?:from\s+)?(\w+)?/i,
    ]);

    // Help intent
    this.patterns.set('help', [
      /help/i,
      /what\s+can\s+you\s+do/i,
      /commands?/i,
    ]);
  }

  recognize(text: string): Intent {
    for (const [intentName, patterns] of this.patterns) {
      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
          return {
            name: intentName,
            confidence: 0.9,
            parameters: this.extractParameters(intentName, match),
          };
        }
      }
    }

    return {
      name: 'unknown',
      confidence: 0,
      parameters: {},
    };
  }

  private extractParameters(intent: string, match: RegExpMatchArray): Record<string, string> {
    const params: Record<string, string> = {};

    switch (intent) {
      case 'run_tests':
        if (match[1]) params.testType = match[1].trim();
        if (match[2]) params.environment = match[2].trim();
        break;
      case 'check_status':
      case 'show_failures':
        if (match[1]) params.timeframe = match[1].trim();
        break;
    }

    return params;
  }
}

// ============================================
// 3. Command Handler
// ============================================

class TestBotCommandHandler {
  async handleIntent(intent: Intent): Promise<BotResponse> {
    switch (intent.name) {
      case 'run_tests':
        return this.handleRunTests(intent.parameters);
      case 'check_status':
        return this.handleCheckStatus(intent.parameters);
      case 'show_failures':
        return this.handleShowFailures(intent.parameters);
      case 'help':
        return this.handleHelp();
      default:
        return this.handleUnknown();
    }
  }

  private async handleRunTests(params: Record<string, string>): Promise<BotResponse> {
    const testType = params.testType || 'all';
    const env = params.environment || 'staging';

    // In production, trigger actual test run
    console.log(`🧪 Starting ${testType} tests on ${env}...`);

    return {
      text: `🚀 Starting ${testType} tests on ${env} environment`,
      attachments: [
        {
          title: 'Test Run Initiated',
          text: `Test type: ${testType}\nEnvironment: ${env}\nStarted at: ${new Date().toISOString()}`,
          color: '#36a64f',
        },
      ],
      actions: [
        { type: 'button', text: 'View Progress', value: 'view_progress' },
        { type: 'button', text: 'Cancel', value: 'cancel_run' },
      ],
    };
  }

  private async handleCheckStatus(params: Record<string, string>): Promise<BotResponse> {
    // Mock status - in production, fetch from test results
    const status = {
      passed: 45,
      failed: 3,
      skipped: 2,
      duration: '5m 32s',
      lastRun: new Date().toISOString(),
    };

    const color = status.failed === 0 ? '#36a64f' : '#ff0000';

    return {
      text: '📊 Test Status Report',
      attachments: [
        {
          title: 'Latest Test Run',
          text: `✅ Passed: ${status.passed}\n❌ Failed: ${status.failed}\n⏭️ Skipped: ${status.skipped}\n⏱️ Duration: ${status.duration}`,
          color,
        },
      ],
    };
  }

  private async handleShowFailures(params: Record<string, string>): Promise<BotResponse> {
    // Mock failures - in production, fetch from test results
    const failures = [
      { name: 'Login test', error: 'Timeout waiting for element' },
      { name: 'Checkout test', error: 'Price mismatch' },
      { name: 'Search test', error: 'No results found' },
    ];

    const failureText = failures
      .map((f, i) => `${i + 1}. **${f.name}**: ${f.error}`)
      .join('\n');

    return {
      text: `❌ Found ${failures.length} failed tests:`,
      attachments: [
        {
          title: 'Failed Tests',
          text: failureText,
          color: '#ff0000',
        },
      ],
    };
  }

  private handleHelp(): BotResponse {
    return {
      text: '🤖 Test Bot Commands',
      attachments: [
        {
          title: 'Available Commands',
          text: `• **run [type] tests on [env]** - Run tests (e.g., "run smoke tests on staging")
• **status** - Check last test run status
• **show failures** - List failed tests
• **help** - Show this message`,
          color: '#0066cc',
        },
      ],
    };
  }

  private handleUnknown(): BotResponse {
    return {
      text: "🤔 I didn't understand that. Try `help` to see available commands.",
    };
  }
}

// ============================================
// 4. Conversation Manager
// ============================================

interface ConversationContext {
  userId: string;
  lastIntent?: Intent;
  pendingAction?: string;
  history: Array<{ role: 'user' | 'bot'; text: string }>;
}

class ConversationManager {
  private contexts: Map<string, ConversationContext> = new Map();
  private recognizer: IntentRecognizer;
  private handler: TestBotCommandHandler;

  constructor() {
    this.recognizer = new IntentRecognizer();
    this.handler = new TestBotCommandHandler();
  }

  async processMessage(message: BotMessage): Promise<BotResponse> {
    // Get or create conversation context
    let context = this.contexts.get(message.user);
    if (!context) {
      context = {
        userId: message.user,
        history: [],
      };
      this.contexts.set(message.user, context);
    }

    // Add user message to history
    context.history.push({ role: 'user', text: message.text });

    // Recognize intent
    const intent = this.recognizer.recognize(message.text);
    context.lastIntent = intent;

    // Handle intent
    const response = await this.handler.handleIntent(intent);

    // Add bot response to history
    context.history.push({ role: 'bot', text: response.text });

    // Keep history limited
    if (context.history.length > 20) {
      context.history = context.history.slice(-20);
    }

    return response;
  }
}

// ============================================
// 5. Main Bot Class
// ============================================

class TestBot {
  private conversationManager: ConversationManager;

  constructor() {
    this.conversationManager = new ConversationManager();
  }

  async onMessage(message: BotMessage): Promise<BotResponse> {
    console.log(`📨 Received: "${message.text}" from ${message.user}`);
    const response = await this.conversationManager.processMessage(message);
    console.log(`📤 Response: "${response.text}"`);
    return response;
  }
}

// Example usage
async function demo() {
  const bot = new TestBot();

  const messages = [
    'run smoke tests on staging',
    'what is the status',
    'show me failed tests',
    'help',
  ];

  for (const text of messages) {
    await bot.onMessage({
      text,
      user: 'user123',
      channel: 'general',
      timestamp: new Date(),
      platform: 'slack',
    });
    console.log('---');
  }
}

/**
 * EXERCISE:
 * 1. Add Slack webhook integration
 * 2. Implement actual test execution
 * 3. Add authentication for sensitive commands
 * 4. Create a web dashboard companion
 * 5. Add scheduled test notifications
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle ambiguous commands?
 * A1: Use confidence scores from intent recognition. If below
 *     threshold, ask for clarification. Use conversation context.
 *
 * Q2: How do you secure sensitive commands?
 * A2: Implement user authentication, role-based access, and
 *     require confirmation for destructive actions.
 */

/**
 * LEARNING:
 * - Intent recognition maps natural language to actions
 * - Conversation context enables multi-turn interactions
 * - Platform adapters allow same bot on multiple channels
 * - Response formatting should match platform capabilities
 *
 * ONE LINER:
 * "Conversational bots: Run tests with a simple message."
 */

export { TestBot, IntentRecognizer, TestBotCommandHandler, ConversationManager };
