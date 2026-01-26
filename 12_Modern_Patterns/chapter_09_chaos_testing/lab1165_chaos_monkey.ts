/**
 * Lab 1165: Chaos Monkey Implementation
 *
 * CONCEPT:
 * Chaos Monkey is Netflix's famous tool that randomly terminates instances
 * in production to ensure services can handle failures. This lab shows
 * how to implement similar chaos testing for your applications.
 *
 * BULLET POINTS:
 * - Random instance termination
 * - Scheduled chaos windows
 * - Blast radius control
 * - Automatic rollback
 * - Integration with orchestrators
 *
 * EXAMPLES:
 * - Simple Chaos Monkey implementation
 * - Kubernetes pod killer
 * - Playwright chaos for UI testing
 */

import { Page } from '@playwright/test';

// ============================================
// 1. Chaos Monkey Configuration
// ============================================

interface ChaosMonkeyConfig {
  enabled: boolean;
  schedule: ChaosSchedule;
  targets: ChaosTarget[];
  blastRadius: BlastRadius;
  notifications: NotificationConfig;
}

interface ChaosSchedule {
  enabled: boolean;
  startHour: number;  // 0-23
  endHour: number;    // 0-23
  daysOfWeek: number[]; // 0=Sunday, 6=Saturday
  timezone: string;
}

interface ChaosTarget {
  name: string;
  type: 'service' | 'pod' | 'instance' | 'container';
  selector: string;
  probability: number; // 0-1
  cooldownMinutes: number;
}

interface BlastRadius {
  maxTargets: number;
  maxPercentage: number;
  excludePatterns: string[];
}

interface NotificationConfig {
  slack?: string;
  email?: string[];
  pagerDuty?: string;
}

const DEFAULT_CONFIG: ChaosMonkeyConfig = {
  enabled: true,
  schedule: {
    enabled: true,
    startHour: 9,
    endHour: 17,
    daysOfWeek: [1, 2, 3, 4, 5], // Monday-Friday
    timezone: 'America/Los_Angeles',
  },
  targets: [
    { name: 'web-service', type: 'pod', selector: 'app=web', probability: 0.1, cooldownMinutes: 60 },
    { name: 'api-service', type: 'pod', selector: 'app=api', probability: 0.05, cooldownMinutes: 120 },
  ],
  blastRadius: {
    maxTargets: 1,
    maxPercentage: 10,
    excludePatterns: ['*-critical-*', '*-database-*'],
  },
  notifications: {
    slack: '#chaos-alerts',
  },
};

// ============================================
// 2. Chaos Monkey Implementation
// ============================================

interface ChaosEvent {
  id: string;
  timestamp: Date;
  target: string;
  action: string;
  success: boolean;
  rollbackAvailable: boolean;
}

class ChaosMonkey {
  private config: ChaosMonkeyConfig;
  private events: ChaosEvent[] = [];
  private lastChaosTime: Map<string, Date> = new Map();
  private isRunning: boolean = false;

  constructor(config: ChaosMonkeyConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  // Start the chaos monkey
  start(): void {
    if (!this.config.enabled) {
      console.log('🐒 Chaos Monkey is disabled');
      return;
    }

    console.log('🐒 Chaos Monkey started!');
    this.isRunning = true;
    this.runChaosLoop();
  }

  // Stop the chaos monkey
  stop(): void {
    console.log('🐒 Chaos Monkey stopped');
    this.isRunning = false;
  }

  // Main chaos loop
  private async runChaosLoop(): Promise<void> {
    while (this.isRunning) {
      if (this.isWithinSchedule()) {
        await this.unleashChaos();
      }

      // Wait before next iteration (1 minute)
      await this.wait(60000);
    }
  }

  // Check if current time is within chaos schedule
  private isWithinSchedule(): boolean {
    if (!this.config.schedule.enabled) return true;

    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay();

    return (
      hour >= this.config.schedule.startHour &&
      hour < this.config.schedule.endHour &&
      this.config.schedule.daysOfWeek.includes(day)
    );
  }

  // Unleash chaos on targets
  private async unleashChaos(): Promise<void> {
    for (const target of this.config.targets) {
      // Check cooldown
      const lastChaos = this.lastChaosTime.get(target.name);
      if (lastChaos) {
        const cooldownMs = target.cooldownMinutes * 60 * 1000;
        if (Date.now() - lastChaos.getTime() < cooldownMs) {
          continue;
        }
      }

      // Check probability
      if (Math.random() > target.probability) {
        continue;
      }

      // Check blast radius
      if (!this.checkBlastRadius(target)) {
        continue;
      }

      // Execute chaos
      await this.executeChoas(target);
    }
  }

  // Check if chaos would exceed blast radius
  private checkBlastRadius(target: ChaosTarget): boolean {
    // Check exclusion patterns
    for (const pattern of this.config.blastRadius.excludePatterns) {
      const regex = new RegExp(pattern.replace('*', '.*'));
      if (regex.test(target.name)) {
        return false;
      }
    }

    // Check max targets
    const recentEvents = this.events.filter(
      e => Date.now() - e.timestamp.getTime() < 3600000 // Last hour
    );
    if (recentEvents.length >= this.config.blastRadius.maxTargets) {
      return false;
    }

    return true;
  }

  // Execute chaos on a target
  private async executeChoas(target: ChaosTarget): Promise<void> {
    const event: ChaosEvent = {
      id: `chaos-${Date.now()}`,
      timestamp: new Date(),
      target: target.name,
      action: 'terminate',
      success: false,
      rollbackAvailable: true,
    };

    console.log(`🐒💥 Chaos Monkey attacking: ${target.name}`);

    try {
      // In production, this would call Kubernetes API, AWS API, etc.
      await this.terminateTarget(target);
      event.success = true;
      console.log(`🐒✅ Successfully terminated: ${target.name}`);
    } catch (error: any) {
      console.log(`🐒❌ Failed to terminate: ${error.message}`);
    }

    this.events.push(event);
    this.lastChaosTime.set(target.name, new Date());

    // Send notification
    await this.notify(event);
  }

  // Terminate a target (mock implementation)
  private async terminateTarget(target: ChaosTarget): Promise<void> {
    console.log(`   Type: ${target.type}`);
    console.log(`   Selector: ${target.selector}`);

    // In production:
    // - Kubernetes: kubectl delete pod -l ${target.selector} --wait=false
    // - AWS: aws ec2 terminate-instances --instance-ids ${instanceId}
    // - Docker: docker kill ${containerId}
  }

  // Send notification
  private async notify(event: ChaosEvent): Promise<void> {
    const message = `🐒 Chaos Monkey: ${event.action} on ${event.target} - ${event.success ? 'SUCCESS' : 'FAILED'}`;
    console.log(`   Notification: ${message}`);
  }

  private wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================
// 3. UI Chaos Monkey for Playwright
// ============================================

class UIChaosMoney {
  constructor(private page: Page) {}

  // Randomly fail API calls
  async enableRandomAPIFailures(failureRate: number = 0.1): Promise<void> {
    console.log(`🐒 UI Chaos: ${failureRate * 100}% API failure rate`);

    await this.page.route('**/api/**', async route => {
      if (Math.random() < failureRate) {
        await route.fulfill({ status: 500, body: 'Chaos Monkey!' });
      } else {
        await route.continue();
      }
    });
  }

  // Randomly add latency
  async enableRandomLatency(maxLatencyMs: number = 2000): Promise<void> {
    console.log(`🐒 UI Chaos: Random latency up to ${maxLatencyMs}ms`);

    await this.page.route('**/*', async route => {
      const delay = Math.random() * maxLatencyMs;
      await new Promise(resolve => setTimeout(resolve, delay));
      await route.continue();
    });
  }

  // Randomly go offline
  async enableIntermittentOffline(offlineChance: number = 0.05): Promise<void> {
    console.log(`🐒 UI Chaos: ${offlineChance * 100}% chance of going offline`);

    setInterval(async () => {
      if (Math.random() < offlineChance) {
        await this.page.context().setOffline(true);
        setTimeout(async () => {
          await this.page.context().setOffline(false);
        }, 5000);
      }
    }, 10000);
  }
}

// ============================================
// 4. Example Usage
// ============================================

function exampleChaosMonkey(): void {
  console.log('='.repeat(50));
  console.log('🐒 CHAOS MONKEY IMPLEMENTATION');
  console.log('='.repeat(50));

  // Configuration
  console.log('\n1️⃣ Default Configuration:\n');
  console.log(`   Schedule: ${DEFAULT_CONFIG.schedule.startHour}:00 - ${DEFAULT_CONFIG.schedule.endHour}:00`);
  console.log(`   Days: Mon-Fri`);
  console.log(`   Max targets/hour: ${DEFAULT_CONFIG.blastRadius.maxTargets}`);

  // Targets
  console.log('\n2️⃣ Chaos Targets:\n');
  DEFAULT_CONFIG.targets.forEach(t => {
    console.log(`   ${t.name}: ${t.probability * 100}% probability, ${t.cooldownMinutes}min cooldown`);
  });

  // Safety controls
  console.log('\n3️⃣ Safety Controls:\n');
  console.log('   ✓ Schedule-based execution');
  console.log('   ✓ Probability-based targeting');
  console.log('   ✓ Cooldown between attacks');
  console.log('   ✓ Blast radius limits');
  console.log('   ✓ Exclusion patterns');
}

// Run example
exampleChaosMonkey();

/**
 * EXERCISE:
 * 1. Configure Chaos Monkey for your environment
 * 2. Set appropriate blast radius limits
 * 3. Define exclusion patterns for critical services
 * 4. Test with UI Chaos Monkey in staging
 * 5. Set up notifications for chaos events
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Should Chaos Monkey run in production?
 * A1: Yes, that's the point! But start with staging,
 *     use strict blast radius, and have rollback ready.
 *
 * Q2: How do you prevent Chaos Monkey from causing outages?
 * A2: Blast radius limits, exclusion patterns, schedule windows,
 *     cooldowns, and automatic rollback mechanisms.
 */

/**
 * LEARNING:
 * - Chaos Monkey builds confidence in resilience
 * - Always have safety controls (blast radius, schedule)
 * - Start small and expand gradually
 * - Monitor and learn from each chaos event
 *
 * ONE LINER:
 * "Chaos Monkey: Random destruction to build unbreakable systems."
 */

export { ChaosMonkey, UIChaosMoney, DEFAULT_CONFIG };
