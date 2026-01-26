/**
 * Lab 1185: AWS Cost Optimization for Test Automation
 *
 * CONCEPT:
 * Test automation can incur significant AWS costs if not managed properly.
 * This lab covers strategies to optimize costs while maintaining test
 * effectiveness, including resource cleanup, right-sizing, and scheduling.
 *
 * BULLET POINTS:
 * - Resource lifecycle management
 * - S3 lifecycle policies
 * - Spot instances for test runners
 * - Cost monitoring and alerts
 * - Cleanup automation
 *
 * EXAMPLES:
 * - Automatic artifact cleanup
 * - Test environment scheduling
 * - Cost allocation tags
 */

// ============================================
// 1. Cost Optimization Strategies
// ============================================

interface CostStrategy {
  name: string;
  description: string;
  potentialSavings: string;
  implementation: string[];
}

const COST_STRATEGIES: CostStrategy[] = [
  {
    name: 'S3 Lifecycle Policies',
    description: 'Automatically delete or archive old test artifacts',
    potentialSavings: '30-50% on S3 storage',
    implementation: [
      'Delete screenshots after 7 days',
      'Move reports to Glacier after 30 days',
      'Delete all artifacts after 90 days',
    ],
  },
  {
    name: 'Spot Instances',
    description: 'Use spot instances for test runners',
    potentialSavings: '60-90% on EC2 costs',
    implementation: [
      'Configure spot fleet for parallel tests',
      'Use spot interruption handling',
      'Fall back to on-demand if needed',
    ],
  },
  {
    name: 'Environment Scheduling',
    description: 'Stop test environments outside business hours',
    potentialSavings: '65% on always-on resources',
    implementation: [
      'Stop dev/test environments at night',
      'Weekend shutdown for non-critical envs',
      'Use Lambda for start/stop automation',
    ],
  },
  {
    name: 'Right-Sizing',
    description: 'Use appropriate instance sizes for workloads',
    potentialSavings: '20-40% on compute',
    implementation: [
      'Analyze CPU/memory utilization',
      'Downsize over-provisioned instances',
      'Use ARM instances where possible',
    ],
  },
  {
    name: 'DynamoDB On-Demand',
    description: 'Use on-demand capacity for variable workloads',
    potentialSavings: 'Variable, depends on usage pattern',
    implementation: [
      'Switch from provisioned to on-demand',
      'Use TTL for automatic data cleanup',
      'Optimize query patterns',
    ],
  },
];

// ============================================
// 2. S3 Lifecycle Configuration
// ============================================

interface S3LifecycleRule {
  id: string;
  prefix: string;
  transitions: { days: number; storageClass: string }[];
  expiration?: { days: number };
}

const S3_LIFECYCLE_RULES: S3LifecycleRule[] = [
  {
    id: 'screenshots-cleanup',
    prefix: 'screenshots/',
    transitions: [],
    expiration: { days: 7 },
  },
  {
    id: 'videos-cleanup',
    prefix: 'videos/',
    transitions: [
      { days: 3, storageClass: 'STANDARD_IA' },
    ],
    expiration: { days: 14 },
  },
  {
    id: 'reports-archive',
    prefix: 'reports/',
    transitions: [
      { days: 30, storageClass: 'GLACIER' },
    ],
    expiration: { days: 365 },
  },
  {
    id: 'traces-cleanup',
    prefix: 'traces/',
    transitions: [],
    expiration: { days: 3 },
  },
];

// ============================================
// 3. Cost Monitor
// ============================================

interface CostMetric {
  service: string;
  cost: number;
  usage: string;
  trend: 'up' | 'down' | 'stable';
}

class CostMonitor {
  private budget: number;
  private alertThreshold: number;

  constructor(monthlyBudget: number, alertThreshold: number = 0.8) {
    this.budget = monthlyBudget;
    this.alertThreshold = alertThreshold;
  }

  // Get current costs (mock)
  async getCurrentCosts(): Promise<CostMetric[]> {
    // Mock implementation - use AWS Cost Explorer API
    return [
      { service: 'S3', cost: 45.00, usage: '500 GB', trend: 'stable' },
      { service: 'EC2', cost: 120.00, usage: '720 hours', trend: 'up' },
      { service: 'DynamoDB', cost: 25.00, usage: '10M requests', trend: 'down' },
      { service: 'CloudWatch', cost: 15.00, usage: '50 GB logs', trend: 'stable' },
      { service: 'Lambda', cost: 5.00, usage: '1M invocations', trend: 'stable' },
    ];
  }

  // Check budget
  async checkBudget(): Promise<{ withinBudget: boolean; percentUsed: number }> {
    const costs = await this.getCurrentCosts();
    const totalCost = costs.reduce((sum, c) => sum + c.cost, 0);
    const percentUsed = totalCost / this.budget;

    console.log(`💰 Budget Check:`);
    console.log(`   Total Cost: $${totalCost.toFixed(2)}`);
    console.log(`   Budget: $${this.budget.toFixed(2)}`);
    console.log(`   Used: ${(percentUsed * 100).toFixed(1)}%`);

    if (percentUsed >= this.alertThreshold) {
      console.log(`   ⚠️ WARNING: Approaching budget limit!`);
    }

    return { withinBudget: percentUsed < 1, percentUsed };
  }

  // Generate cost report
  async generateReport(): Promise<string> {
    const costs = await this.getCurrentCosts();
    const totalCost = costs.reduce((sum, c) => sum + c.cost, 0);

    let report = '\n💰 AWS COST REPORT\n';
    report += '='.repeat(50) + '\n\n';

    report += 'Service'.padEnd(15) + 'Cost'.padEnd(12) + 'Usage'.padEnd(20) + 'Trend\n';
    report += '-'.repeat(50) + '\n';

    for (const metric of costs) {
      const trendIcon = { up: '📈', down: '📉', stable: '➡️' }[metric.trend];
      report += metric.service.padEnd(15);
      report += `$${metric.cost.toFixed(2)}`.padEnd(12);
      report += metric.usage.padEnd(20);
      report += trendIcon + '\n';
    }

    report += '-'.repeat(50) + '\n';
    report += `TOTAL: $${totalCost.toFixed(2)}\n`;
    report += `Budget: $${this.budget.toFixed(2)} (${((totalCost / this.budget) * 100).toFixed(1)}% used)\n`;

    return report;
  }
}

// ============================================
// 4. Resource Cleanup
// ============================================

class ResourceCleanup {
  // Clean up old test artifacts
  async cleanupS3Artifacts(bucket: string, olderThanDays: number): Promise<number> {
    console.log(`🧹 Cleaning S3 artifacts older than ${olderThanDays} days...`);

    // Mock implementation
    const deletedCount = 150;
    console.log(`   ✅ Deleted ${deletedCount} objects`);

    return deletedCount;
  }

  // Clean up DynamoDB test data
  async cleanupDynamoDB(tableName: string, olderThanDays: number): Promise<number> {
    console.log(`🧹 Cleaning DynamoDB records older than ${olderThanDays} days...`);

    // Mock implementation
    const deletedCount = 500;
    console.log(`   ✅ Deleted ${deletedCount} records`);

    return deletedCount;
  }

  // Clean up CloudWatch logs
  async cleanupCloudWatchLogs(logGroupPrefix: string, retentionDays: number): Promise<void> {
    console.log(`🧹 Setting log retention to ${retentionDays} days...`);

    // Mock implementation
    console.log(`   ✅ Log retention configured`);
  }

  // Run full cleanup
  async runFullCleanup(): Promise<void> {
    console.log('\n🧹 RUNNING FULL CLEANUP\n');

    await this.cleanupS3Artifacts('test-automation-artifacts', 30);
    await this.cleanupDynamoDB('test-automation-data', 90);
    await this.cleanupCloudWatchLogs('/test-automation/', 14);

    console.log('\n✅ Cleanup complete');
  }
}

// ============================================
// 5. Cost Tags
// ============================================

const COST_ALLOCATION_TAGS = {
  required: [
    { key: 'Environment', values: ['dev', 'test', 'staging', 'prod'] },
    { key: 'Project', values: ['test-automation'] },
    { key: 'Team', values: ['qa', 'engineering'] },
  ],
  optional: [
    { key: 'TestSuite', description: 'Name of test suite' },
    { key: 'RunId', description: 'Unique test run identifier' },
    { key: 'Owner', description: 'Team or person responsible' },
  ],
};

// ============================================
// 6. Example Usage
// ============================================

function exampleCostOptimization(): void {
  console.log('='.repeat(50));
  console.log('💰 AWS COST OPTIMIZATION');
  console.log('='.repeat(50));

  // Strategies
  console.log('\n1️⃣ Cost Optimization Strategies:\n');
  COST_STRATEGIES.slice(0, 3).forEach(strategy => {
    console.log(`   ${strategy.name}`);
    console.log(`     Savings: ${strategy.potentialSavings}`);
  });

  // S3 lifecycle
  console.log('\n2️⃣ S3 Lifecycle Rules:\n');
  S3_LIFECYCLE_RULES.forEach(rule => {
    console.log(`   ${rule.id}: ${rule.prefix} → ${rule.expiration?.days || 'archive'} days`);
  });

  // Cost monitoring
  console.log('\n3️⃣ Cost Monitoring:\n');
  const monitor = new CostMonitor(500);
  monitor.checkBudget();
}

// Run example
exampleCostOptimization();

/**
 * EXERCISE:
 * 1. Set up S3 lifecycle policies
 * 2. Configure cost allocation tags
 * 3. Create budget alerts
 * 4. Implement cleanup automation
 * 5. Analyze and optimize costs
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you track costs by test suite?
 * A1: Use cost allocation tags on all resources.
 *     Tag with TestSuite, RunId, and Environment.
 *
 * Q2: What's the biggest cost driver in test automation?
 * A2: Usually EC2 for test runners. Use spot instances
 *     and right-sizing to reduce by 60-80%.
 */

/**
 * LEARNING:
 * - Lifecycle policies automate cleanup
 * - Spot instances dramatically reduce costs
 * - Tags enable cost tracking and allocation
 * - Regular monitoring prevents surprises
 *
 * ONE LINER:
 * "Optimize costs: Test more, spend less."
 */

export { CostMonitor, ResourceCleanup, COST_STRATEGIES, S3_LIFECYCLE_RULES };
