/**
 * Lab 1353: Multi-Agent Conflict Resolution
 *
 * CONCEPT:
 * Conflict resolution handles situations where multiple agents
 * compete for resources, produce conflicting results, or have
 * incompatible goals. Resolution strategies ensure system progress.
 *
 * BULLET POINTS:
 * - Resource contention handling
 * - Result conflict resolution
 * - Priority-based arbitration
 * - Negotiation protocols
 * - Deadlock prevention
 *
 * EXAMPLES:
 * - Resolve test environment conflicts
 * - Handle conflicting test results
 * - Arbitrate resource requests
 */

// ============================================
// 1. Conflict Types
// ============================================

interface Conflict {
  id: string;
  type: ConflictType;
  parties: string[];
  resource?: string;
  description: string;
  timestamp: Date;
  status: 'detected' | 'resolving' | 'resolved' | 'escalated';
  resolution?: Resolution;
}

type ConflictType =
  | 'resource_contention'
  | 'result_disagreement'
  | 'priority_conflict'
  | 'deadlock'
  | 'state_inconsistency';

interface Resolution {
  strategy: ResolutionStrategy;
  winner?: string;
  action: string;
  timestamp: Date;
  accepted: boolean;
}

type ResolutionStrategy =
  | 'priority_based'
  | 'first_come_first_served'
  | 'random'
  | 'negotiation'
  | 'split'
  | 'escalate';

interface ResourceRequest {
  agentId: string;
  resourceId: string;
  priority: number;
  timestamp: Date;
  duration: number; // ms
  exclusive: boolean;
}

interface TestResultConflict {
  testId: string;
  results: { agentId: string; result: 'pass' | 'fail'; confidence: number }[];
}

// ============================================
// 2. Resource Conflict Resolver
// ============================================

class ResourceConflictResolver {
  private resources: Map<string, ResourceState> = new Map();
  private pendingRequests: Map<string, ResourceRequest[]> = new Map();
  private conflicts: Conflict[] = [];

  registerResource(resourceId: string, capacity = 1): void {
    this.resources.set(resourceId, {
      id: resourceId,
      capacity,
      currentHolders: [],
      waitQueue: [],
    });
    this.pendingRequests.set(resourceId, []);
  }

  requestResource(request: ResourceRequest): RequestResult {
    const resource = this.resources.get(request.resourceId);
    if (!resource) {
      return { granted: false, reason: 'Resource not found' };
    }

    // Check if resource is available
    if (this.canGrant(resource, request)) {
      this.grantResource(resource, request);
      return { granted: true };
    }

    // Check for conflict
    const conflict = this.detectConflict(resource, request);
    if (conflict) {
      this.conflicts.push(conflict);
      return this.resolveConflict(conflict, resource, request);
    }

    // Queue the request
    resource.waitQueue.push(request);
    return { granted: false, reason: 'Resource busy, queued', position: resource.waitQueue.length };
  }

  releaseResource(agentId: string, resourceId: string): void {
    const resource = this.resources.get(resourceId);
    if (!resource) return;

    resource.currentHolders = resource.currentHolders.filter(h => h !== agentId);

    // Process wait queue
    this.processWaitQueue(resource);
  }

  private canGrant(resource: ResourceState, request: ResourceRequest): boolean {
    if (request.exclusive) {
      return resource.currentHolders.length === 0;
    }
    return resource.currentHolders.length < resource.capacity;
  }

  private grantResource(resource: ResourceState, request: ResourceRequest): void {
    resource.currentHolders.push(request.agentId);
    console.log(`Resource ${resource.id} granted to ${request.agentId}`);
  }

  private detectConflict(resource: ResourceState, request: ResourceRequest): Conflict | null {
    if (resource.currentHolders.length === 0) return null;

    // Conflict if exclusive request and resource is held
    if (request.exclusive || resource.capacity === 1) {
      return {
        id: `CONF-${Date.now()}`,
        type: 'resource_contention',
        parties: [request.agentId, ...resource.currentHolders],
        resource: resource.id,
        description: `Multiple agents competing for ${resource.id}`,
        timestamp: new Date(),
        status: 'detected',
      };
    }

    return null;
  }

  private resolveConflict(conflict: Conflict, resource: ResourceState, request: ResourceRequest): RequestResult {
    conflict.status = 'resolving';

    // Get all competing requests
    const competitors = [
      request,
      ...resource.waitQueue.filter(r => r.resourceId === resource.id),
    ];

    // Priority-based resolution
    competitors.sort((a, b) => b.priority - a.priority || a.timestamp.getTime() - b.timestamp.getTime());

    const winner = competitors[0];

    conflict.resolution = {
      strategy: 'priority_based',
      winner: winner.agentId,
      action: `Grant to ${winner.agentId} (priority: ${winner.priority})`,
      timestamp: new Date(),
      accepted: true,
    };
    conflict.status = 'resolved';

    if (winner.agentId === request.agentId) {
      // Current request wins - preempt if needed
      if (resource.currentHolders.length > 0) {
        console.log(`Preempting ${resource.currentHolders.join(', ')} for ${winner.agentId}`);
        resource.currentHolders = [];
      }
      this.grantResource(resource, request);
      return { granted: true, preempted: true };
    }

    // Queue the request
    resource.waitQueue.push(request);
    return { granted: false, reason: 'Lower priority, queued' };
  }

  private processWaitQueue(resource: ResourceState): void {
    while (resource.waitQueue.length > 0 && this.canGrant(resource, resource.waitQueue[0])) {
      const request = resource.waitQueue.shift()!;
      this.grantResource(resource, request);
    }
  }

  getConflicts(): Conflict[] {
    return [...this.conflicts];
  }

  getResourceStatus(resourceId: string): ResourceState | null {
    return this.resources.get(resourceId) || null;
  }
}

interface ResourceState {
  id: string;
  capacity: number;
  currentHolders: string[];
  waitQueue: ResourceRequest[];
}

interface RequestResult {
  granted: boolean;
  reason?: string;
  position?: number;
  preempted?: boolean;
}

// ============================================
// 3. Result Conflict Resolver
// ============================================

class ResultConflictResolver {
  private conflicts: TestResultConflict[] = [];

  detectConflict(testId: string, results: { agentId: string; result: 'pass' | 'fail'; confidence: number }[]): TestResultConflict | null {
    const uniqueResults = new Set(results.map(r => r.result));

    if (uniqueResults.size > 1) {
      const conflict: TestResultConflict = { testId, results };
      this.conflicts.push(conflict);
      return conflict;
    }

    return null;
  }

  resolveByMajority(conflict: TestResultConflict): 'pass' | 'fail' {
    const passCount = conflict.results.filter(r => r.result === 'pass').length;
    const failCount = conflict.results.filter(r => r.result === 'fail').length;

    return passCount > failCount ? 'pass' : 'fail';
  }

  resolveByConfidence(conflict: TestResultConflict): 'pass' | 'fail' {
    // Weight by confidence
    let passWeight = 0;
    let failWeight = 0;

    for (const result of conflict.results) {
      if (result.result === 'pass') {
        passWeight += result.confidence;
      } else {
        failWeight += result.confidence;
      }
    }

    return passWeight > failWeight ? 'pass' : 'fail';
  }

  resolveByPessimistic(conflict: TestResultConflict): 'pass' | 'fail' {
    // If any agent says fail, it's a fail
    return conflict.results.some(r => r.result === 'fail') ? 'fail' : 'pass';
  }

  resolveByOptimistic(conflict: TestResultConflict): 'pass' | 'fail' {
    // If any agent says pass with high confidence, it's a pass
    const highConfidencePass = conflict.results.find(r => r.result === 'pass' && r.confidence > 0.8);
    return highConfidencePass ? 'pass' : 'fail';
  }

  markAsFlaky(conflict: TestResultConflict): void {
    console.log(`Test ${conflict.testId} marked as flaky due to conflicting results`);
  }

  getConflicts(): TestResultConflict[] {
    return [...this.conflicts];
  }
}

// ============================================
// 4. Deadlock Detector
// ============================================

class DeadlockDetector {
  private waitGraph: Map<string, Set<string>> = new Map(); // agent -> waiting for agents

  addWait(waitingAgent: string, holdingAgent: string): void {
    if (!this.waitGraph.has(waitingAgent)) {
      this.waitGraph.set(waitingAgent, new Set());
    }
    this.waitGraph.get(waitingAgent)!.add(holdingAgent);
  }

  removeWait(waitingAgent: string, holdingAgent?: string): void {
    if (holdingAgent) {
      this.waitGraph.get(waitingAgent)?.delete(holdingAgent);
    } else {
      this.waitGraph.delete(waitingAgent);
    }
  }

  detectDeadlock(): string[] | null {
    // Find cycles in wait graph using DFS
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const cycle: string[] = [];

    const dfs = (node: string): boolean => {
      visited.add(node);
      recursionStack.add(node);

      const neighbors = this.waitGraph.get(node) || new Set();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          if (dfs(neighbor)) {
            cycle.unshift(node);
            return true;
          }
        } else if (recursionStack.has(neighbor)) {
          cycle.unshift(neighbor);
          cycle.unshift(node);
          return true;
        }
      }

      recursionStack.delete(node);
      return false;
    };

    for (const node of this.waitGraph.keys()) {
      if (!visited.has(node)) {
        if (dfs(node)) {
          return cycle;
        }
      }
    }

    return null;
  }

  resolveDeadlock(cycle: string[]): string {
    // Choose victim (lowest priority or random)
    const victim = cycle[Math.floor(Math.random() * cycle.length)];
    console.log(`Deadlock detected: ${cycle.join(' -> ')}`);
    console.log(`Victim selected: ${victim}`);

    // Remove victim from wait graph
    this.waitGraph.delete(victim);
    for (const waits of this.waitGraph.values()) {
      waits.delete(victim);
    }

    return victim;
  }
}

// ============================================
// 5. Negotiation Protocol
// ============================================

interface NegotiationOffer {
  agentId: string;
  resourceId: string;
  offer: number; // priority/bid
  constraints: string[];
}

class NegotiationProtocol {
  private offers: Map<string, NegotiationOffer[]> = new Map(); // resourceId -> offers

  submitOffer(offer: NegotiationOffer): void {
    if (!this.offers.has(offer.resourceId)) {
      this.offers.set(offer.resourceId, []);
    }
    this.offers.get(offer.resourceId)!.push(offer);
  }

  negotiate(resourceId: string): NegotiationResult {
    const resourceOffers = this.offers.get(resourceId) || [];

    if (resourceOffers.length === 0) {
      return { success: false, reason: 'No offers' };
    }

    if (resourceOffers.length === 1) {
      return {
        success: true,
        winner: resourceOffers[0].agentId,
        offer: resourceOffers[0].offer,
      };
    }

    // Auction-style: highest offer wins
    resourceOffers.sort((a, b) => b.offer - a.offer);
    const winner = resourceOffers[0];

    // Check if constraints are compatible
    const compatible = this.checkConstraints(winner, resourceOffers.slice(1));

    if (!compatible) {
      return {
        success: false,
        reason: 'Incompatible constraints',
        alternatives: resourceOffers.slice(1).map(o => o.agentId),
      };
    }

    return {
      success: true,
      winner: winner.agentId,
      offer: winner.offer,
    };
  }

  private checkConstraints(winner: NegotiationOffer, others: NegotiationOffer[]): boolean {
    // Simple constraint check - could be more sophisticated
    for (const other of others) {
      if (other.constraints.includes('exclusive') && winner.constraints.includes('exclusive')) {
        return false;
      }
    }
    return true;
  }

  clearOffers(resourceId: string): void {
    this.offers.delete(resourceId);
  }
}

interface NegotiationResult {
  success: boolean;
  winner?: string;
  offer?: number;
  reason?: string;
  alternatives?: string[];
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleConflictResolution() {
  console.log('='.repeat(50));
  console.log('⚔️ MULTI-AGENT CONFLICT RESOLUTION');
  console.log('='.repeat(50));

  // 1. Resource Conflict
  console.log('\n1️⃣ Resource Conflict Resolution:');
  const resourceResolver = new ResourceConflictResolver();

  resourceResolver.registerResource('staging-env', 1);

  const result1 = resourceResolver.requestResource({
    agentId: 'agent-1',
    resourceId: 'staging-env',
    priority: 5,
    timestamp: new Date(),
    duration: 60000,
    exclusive: true,
  });
  console.log(`   Agent-1 request: ${result1.granted ? 'Granted' : result1.reason}`);

  const result2 = resourceResolver.requestResource({
    agentId: 'agent-2',
    resourceId: 'staging-env',
    priority: 10, // Higher priority
    timestamp: new Date(),
    duration: 30000,
    exclusive: true,
  });
  console.log(`   Agent-2 request: ${result2.granted ? 'Granted' : result2.reason}`);

  // 2. Result Conflict
  console.log('\n2️⃣ Result Conflict Resolution:');
  const resultResolver = new ResultConflictResolver();

  const conflict = resultResolver.detectConflict('login-test', [
    { agentId: 'agent-1', result: 'pass', confidence: 0.9 },
    { agentId: 'agent-2', result: 'fail', confidence: 0.7 },
    { agentId: 'agent-3', result: 'pass', confidence: 0.85 },
  ]);

  if (conflict) {
    console.log(`   Conflict detected for ${conflict.testId}`);
    console.log(`   Majority: ${resultResolver.resolveByMajority(conflict)}`);
    console.log(`   Confidence: ${resultResolver.resolveByConfidence(conflict)}`);
    console.log(`   Pessimistic: ${resultResolver.resolveByPessimistic(conflict)}`);
  }

  // 3. Deadlock Detection
  console.log('\n3️⃣ Deadlock Detection:');
  const deadlockDetector = new DeadlockDetector();

  deadlockDetector.addWait('agent-1', 'agent-2');
  deadlockDetector.addWait('agent-2', 'agent-3');
  deadlockDetector.addWait('agent-3', 'agent-1'); // Creates cycle

  const cycle = deadlockDetector.detectDeadlock();
  if (cycle) {
    console.log(`   Deadlock: ${cycle.join(' -> ')}`);
    const victim = deadlockDetector.resolveDeadlock(cycle);
    console.log(`   Resolved by aborting: ${victim}`);
  }

  // 4. Negotiation
  console.log('\n4️⃣ Negotiation Protocol:');
  const negotiation = new NegotiationProtocol();

  negotiation.submitOffer({ agentId: 'agent-1', resourceId: 'perf-env', offer: 5, constraints: [] });
  negotiation.submitOffer({ agentId: 'agent-2', resourceId: 'perf-env', offer: 8, constraints: [] });
  negotiation.submitOffer({ agentId: 'agent-3', resourceId: 'perf-env', offer: 3, constraints: [] });

  const negotiationResult = negotiation.negotiate('perf-env');
  console.log(`   Winner: ${negotiationResult.winner} (offer: ${negotiationResult.offer})`);
}

/**
 * EXERCISE:
 * 1. Implement timeout-based resolution
 * 2. Add conflict history analysis
 * 3. Create adaptive resolution strategies
 * 4. Implement fair resource sharing
 * 5. Add conflict prediction
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prevent starvation in resource conflicts?
 * A1: Use aging (increase priority over time),
 *     fair queuing, or time-slicing to ensure
 *     all agents eventually get resources.
 *
 * Q2: How do you handle cascading conflicts?
 * A2: Detect conflict chains, resolve root cause
 *     first, use transaction-like rollback, and
 *     implement circuit breakers.
 */

/**
 * LEARNING:
 * - Priority resolves most conflicts
 * - Deadlock detection prevents hangs
 * - Negotiation enables fair sharing
 * - Multiple strategies for different scenarios
 *
 * ONE LINER:
 * "Conflict resolution: Turning competition into cooperation."
 */

export { ResourceConflictResolver, ResultConflictResolver, DeadlockDetector, NegotiationProtocol };
