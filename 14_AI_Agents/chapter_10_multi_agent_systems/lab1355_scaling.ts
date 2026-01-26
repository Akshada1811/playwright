/**
 * Lab 1355: Multi-Agent Scaling Strategies
 *
 * CONCEPT:
 * Scaling enables multi-agent systems to handle varying workloads
 * by dynamically adjusting the number of agents. Auto-scaling
 * ensures optimal resource utilization and test throughput.
 *
 * BULLET POINTS:
 * - Horizontal scaling (add/remove agents)
 * - Vertical scaling (increase capacity)
 * - Auto-scaling policies
 * - Load-based scaling
 * - Predictive scaling
 *
 * EXAMPLES:
 * - Scale up for large test suites
 * - Scale down during idle periods
 * - Handle burst workloads
 */

// ============================================
// 1. Scaling Types
// ============================================

interface ScalingConfig {
  minAgents: number;
  maxAgents: number;
  targetUtilization: number; // 0-1
  scaleUpThreshold: number;
  scaleDownThreshold: number;
  cooldownPeriod: number; // ms
  scaleUpIncrement: number;
  scaleDownIncrement: number;
}

interface AgentInstance {
  id: string;
  type: string;
  status: 'starting' | 'running' | 'stopping' | 'stopped';
  startedAt: Date;
  metrics: InstanceMetrics;
}

interface InstanceMetrics {
  cpuUsage: number;
  memoryUsage: number;
  tasksProcessed: number;
  currentTasks: number;
  queueDepth: number;
}

interface ScalingDecision {
  action: 'scale_up' | 'scale_down' | 'no_change';
  reason: string;
  targetCount: number;
  currentCount: number;
  timestamp: Date;
}

interface ScalingEvent {
  type: 'scale_up' | 'scale_down';
  agentIds: string[];
  reason: string;
  timestamp: Date;
  success: boolean;
}

// ============================================
// 2. Metrics Collector
// ============================================

class MetricsCollector {
  private history: Map<string, InstanceMetrics[]> = new Map();
  private windowSize = 10; // Keep last 10 samples

  record(agentId: string, metrics: InstanceMetrics): void {
    if (!this.history.has(agentId)) {
      this.history.set(agentId, []);
    }

    const agentHistory = this.history.get(agentId)!;
    agentHistory.push(metrics);

    // Keep only recent samples
    if (agentHistory.length > this.windowSize) {
      agentHistory.shift();
    }
  }

  getAverageUtilization(agentId: string): number {
    const agentHistory = this.history.get(agentId);
    if (!agentHistory || agentHistory.length === 0) return 0;

    const avgCpu = agentHistory.reduce((sum, m) => sum + m.cpuUsage, 0) / agentHistory.length;
    const avgMem = agentHistory.reduce((sum, m) => sum + m.memoryUsage, 0) / agentHistory.length;

    return (avgCpu + avgMem) / 2;
  }

  getClusterUtilization(agents: AgentInstance[]): number {
    if (agents.length === 0) return 0;

    const utilizations = agents.map(a => this.getAverageUtilization(a.id));
    return utilizations.reduce((sum, u) => sum + u, 0) / utilizations.length;
  }

  getTotalQueueDepth(agents: AgentInstance[]): number {
    let total = 0;
    for (const agent of agents) {
      const history = this.history.get(agent.id);
      if (history && history.length > 0) {
        total += history[history.length - 1].queueDepth;
      }
    }
    return total;
  }

  getProcessingRate(agentId: string): number {
    const history = this.history.get(agentId);
    if (!history || history.length < 2) return 0;

    const first = history[0];
    const last = history[history.length - 1];

    return last.tasksProcessed - first.tasksProcessed;
  }

  clear(agentId: string): void {
    this.history.delete(agentId);
  }
}

// ============================================
// 3. Auto Scaler
// ============================================

class AutoScaler {
  private config: ScalingConfig;
  private agents: Map<string, AgentInstance> = new Map();
  private metrics: MetricsCollector;
  private lastScaleTime: Date | null = null;
  private scalingHistory: ScalingEvent[] = [];
  private agentCounter = 0;

  constructor(config: ScalingConfig) {
    this.config = config;
    this.metrics = new MetricsCollector();
  }

  registerAgent(agent: AgentInstance): void {
    this.agents.set(agent.id, agent);
  }

  unregisterAgent(agentId: string): void {
    this.agents.delete(agentId);
    this.metrics.clear(agentId);
  }

  updateMetrics(agentId: string, metrics: InstanceMetrics): void {
    this.metrics.record(agentId, metrics);
  }

  evaluate(): ScalingDecision {
    const runningAgents = Array.from(this.agents.values()).filter(a => a.status === 'running');
    const currentCount = runningAgents.length;

    // Check cooldown
    if (this.lastScaleTime) {
      const elapsed = Date.now() - this.lastScaleTime.getTime();
      if (elapsed < this.config.cooldownPeriod) {
        return {
          action: 'no_change',
          reason: `Cooldown period (${Math.round((this.config.cooldownPeriod - elapsed) / 1000)}s remaining)`,
          targetCount: currentCount,
          currentCount,
          timestamp: new Date(),
        };
      }
    }

    const utilization = this.metrics.getClusterUtilization(runningAgents);
    const queueDepth = this.metrics.getTotalQueueDepth(runningAgents);

    // Scale up conditions
    if (utilization > this.config.scaleUpThreshold || queueDepth > currentCount * 5) {
      if (currentCount < this.config.maxAgents) {
        const targetCount = Math.min(
          currentCount + this.config.scaleUpIncrement,
          this.config.maxAgents
        );

        return {
          action: 'scale_up',
          reason: `High utilization (${(utilization * 100).toFixed(1)}%) or queue depth (${queueDepth})`,
          targetCount,
          currentCount,
          timestamp: new Date(),
        };
      }
    }

    // Scale down conditions
    if (utilization < this.config.scaleDownThreshold && queueDepth === 0) {
      if (currentCount > this.config.minAgents) {
        const targetCount = Math.max(
          currentCount - this.config.scaleDownIncrement,
          this.config.minAgents
        );

        return {
          action: 'scale_down',
          reason: `Low utilization (${(utilization * 100).toFixed(1)}%)`,
          targetCount,
          currentCount,
          timestamp: new Date(),
        };
      }
    }

    return {
      action: 'no_change',
      reason: `Utilization within target range (${(utilization * 100).toFixed(1)}%)`,
      targetCount: currentCount,
      currentCount,
      timestamp: new Date(),
    };
  }

  async scaleUp(count: number): Promise<AgentInstance[]> {
    const newAgents: AgentInstance[] = [];

    for (let i = 0; i < count; i++) {
      const agent = await this.createAgent();
      newAgents.push(agent);
      this.registerAgent(agent);
    }

    this.lastScaleTime = new Date();
    this.scalingHistory.push({
      type: 'scale_up',
      agentIds: newAgents.map(a => a.id),
      reason: `Scaling up by ${count}`,
      timestamp: new Date(),
      success: true,
    });

    console.log(`📈 Scaled up: +${count} agents`);
    return newAgents;
  }

  async scaleDown(count: number): Promise<string[]> {
    const runningAgents = Array.from(this.agents.values())
      .filter(a => a.status === 'running')
      .sort((a, b) => {
        // Prefer to remove agents with no current tasks
        const aMetrics = this.metrics.getAverageUtilization(a.id);
        const bMetrics = this.metrics.getAverageUtilization(b.id);
        return aMetrics - bMetrics;
      });

    const toRemove = runningAgents.slice(0, count);
    const removedIds: string[] = [];

    for (const agent of toRemove) {
      await this.terminateAgent(agent.id);
      removedIds.push(agent.id);
    }

    this.lastScaleTime = new Date();
    this.scalingHistory.push({
      type: 'scale_down',
      agentIds: removedIds,
      reason: `Scaling down by ${count}`,
      timestamp: new Date(),
      success: true,
    });

    console.log(`📉 Scaled down: -${count} agents`);
    return removedIds;
  }

  private async createAgent(): Promise<AgentInstance> {
    this.agentCounter++;
    const agent: AgentInstance = {
      id: `agent-${this.agentCounter}`,
      type: 'test-executor',
      status: 'starting',
      startedAt: new Date(),
      metrics: {
        cpuUsage: 0,
        memoryUsage: 0,
        tasksProcessed: 0,
        currentTasks: 0,
        queueDepth: 0,
      },
    };

    // Simulate startup time
    await new Promise(resolve => setTimeout(resolve, 100));
    agent.status = 'running';

    return agent;
  }

  private async terminateAgent(agentId: string): Promise<void> {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.status = 'stopping';
      // Simulate graceful shutdown
      await new Promise(resolve => setTimeout(resolve, 50));
      agent.status = 'stopped';
      this.unregisterAgent(agentId);
    }
  }

  getStatus(): ScalerStatus {
    const runningAgents = Array.from(this.agents.values()).filter(a => a.status === 'running');

    return {
      totalAgents: this.agents.size,
      runningAgents: runningAgents.length,
      utilization: this.metrics.getClusterUtilization(runningAgents),
      config: this.config,
      lastScaleTime: this.lastScaleTime,
      recentEvents: this.scalingHistory.slice(-5),
    };
  }
}

interface ScalerStatus {
  totalAgents: number;
  runningAgents: number;
  utilization: number;
  config: ScalingConfig;
  lastScaleTime: Date | null;
  recentEvents: ScalingEvent[];
}

// ============================================
// 4. Predictive Scaler
// ============================================

class PredictiveScaler {
  private historicalData: { timestamp: Date; workload: number }[] = [];
  private baseScaler: AutoScaler;

  constructor(baseScaler: AutoScaler) {
    this.baseScaler = baseScaler;
  }

  recordWorkload(workload: number): void {
    this.historicalData.push({
      timestamp: new Date(),
      workload,
    });

    // Keep last 24 hours
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    this.historicalData = this.historicalData.filter(d => d.timestamp.getTime() > cutoff);
  }

  predictWorkload(minutesAhead: number): number {
    if (this.historicalData.length < 10) {
      return this.historicalData[this.historicalData.length - 1]?.workload || 0;
    }

    // Simple moving average prediction
    const recentData = this.historicalData.slice(-10);
    const avgWorkload = recentData.reduce((sum, d) => sum + d.workload, 0) / recentData.length;

    // Check for trend
    const firstHalf = recentData.slice(0, 5);
    const secondHalf = recentData.slice(5);

    const firstAvg = firstHalf.reduce((sum, d) => sum + d.workload, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, d) => sum + d.workload, 0) / secondHalf.length;

    const trend = (secondAvg - firstAvg) / firstAvg;

    // Project forward
    return avgWorkload * (1 + trend * (minutesAhead / 5));
  }

  async preScale(minutesAhead = 5): Promise<ScalingDecision> {
    const predictedWorkload = this.predictWorkload(minutesAhead);
    const status = this.baseScaler.getStatus();

    // Calculate needed agents based on predicted workload
    const agentsNeeded = Math.ceil(predictedWorkload / 10); // Assume 10 tasks per agent
    const currentAgents = status.runningAgents;

    if (agentsNeeded > currentAgents) {
      const toAdd = Math.min(
        agentsNeeded - currentAgents,
        status.config.maxAgents - currentAgents
      );

      if (toAdd > 0) {
        await this.baseScaler.scaleUp(toAdd);
        return {
          action: 'scale_up',
          reason: `Predictive: expecting ${predictedWorkload} tasks in ${minutesAhead}min`,
          targetCount: currentAgents + toAdd,
          currentCount: currentAgents,
          timestamp: new Date(),
        };
      }
    }

    return {
      action: 'no_change',
      reason: 'Predicted workload within capacity',
      targetCount: currentAgents,
      currentCount: currentAgents,
      timestamp: new Date(),
    };
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleScaling() {
  console.log('='.repeat(50));
  console.log('📊 MULTI-AGENT SCALING');
  console.log('='.repeat(50));

  // Create auto scaler
  const scaler = new AutoScaler({
    minAgents: 2,
    maxAgents: 10,
    targetUtilization: 0.7,
    scaleUpThreshold: 0.8,
    scaleDownThreshold: 0.3,
    cooldownPeriod: 5000,
    scaleUpIncrement: 2,
    scaleDownIncrement: 1,
  });

  // Initialize with minimum agents
  console.log('\n1️⃣ Initializing agents...');
  await scaler.scaleUp(2);

  // Simulate workload
  console.log('\n2️⃣ Simulating high workload...');
  const agents = Array.from({ length: 2 }, (_, i) => `agent-${i + 1}`);

  for (const agentId of agents) {
    scaler.updateMetrics(agentId, {
      cpuUsage: 0.9,
      memoryUsage: 0.85,
      tasksProcessed: 50,
      currentTasks: 5,
      queueDepth: 20,
    });
  }

  // Evaluate scaling
  let decision = scaler.evaluate();
  console.log(`   Decision: ${decision.action} (${decision.reason})`);

  if (decision.action === 'scale_up') {
    await scaler.scaleUp(decision.targetCount - decision.currentCount);
  }

  // Simulate low workload
  console.log('\n3️⃣ Simulating low workload...');

  // Wait for cooldown
  await new Promise(resolve => setTimeout(resolve, 5100));

  for (let i = 1; i <= 4; i++) {
    scaler.updateMetrics(`agent-${i}`, {
      cpuUsage: 0.1,
      memoryUsage: 0.2,
      tasksProcessed: 100,
      currentTasks: 0,
      queueDepth: 0,
    });
  }

  decision = scaler.evaluate();
  console.log(`   Decision: ${decision.action} (${decision.reason})`);

  if (decision.action === 'scale_down') {
    await scaler.scaleDown(decision.currentCount - decision.targetCount);
  }

  // Show status
  console.log('\n4️⃣ Final Status:');
  const status = scaler.getStatus();
  console.log(`   Running agents: ${status.runningAgents}`);
  console.log(`   Utilization: ${(status.utilization * 100).toFixed(1)}%`);
  console.log(`   Recent events: ${status.recentEvents.length}`);

  // Predictive scaling
  console.log('\n5️⃣ Predictive Scaling:');
  const predictive = new PredictiveScaler(scaler);

  // Record historical workload
  for (let i = 0; i < 15; i++) {
    predictive.recordWorkload(10 + i * 5); // Increasing trend
  }

  const predicted = predictive.predictWorkload(5);
  console.log(`   Predicted workload in 5min: ${predicted.toFixed(0)} tasks`);
}

/**
 * EXERCISE:
 * 1. Implement scheduled scaling
 * 2. Add cost-aware scaling
 * 3. Create multi-region scaling
 * 4. Implement spot instance support
 * 5. Add scaling alerts
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prevent scaling thrashing?
 * A1: Use cooldown periods between scaling actions,
 *     implement hysteresis (different up/down thresholds),
 *     and use moving averages for metrics.
 *
 * Q2: How do you handle scaling during deployments?
 * A2: Implement drain mode for graceful shutdown,
 *     use rolling updates, and pause auto-scaling
 *     during deployment windows.
 */

/**
 * LEARNING:
 * - Auto-scaling adapts to workload
 * - Cooldown prevents thrashing
 * - Predictive scaling anticipates demand
 * - Metrics drive scaling decisions
 *
 * ONE LINER:
 * "Scaling: Right-sizing your agent army in real-time."
 */

export { AutoScaler, PredictiveScaler, MetricsCollector, ScalingConfig };
