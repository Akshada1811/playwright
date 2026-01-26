/**
 * Lab 1352: Multi-Agent Consensus Algorithms
 *
 * CONCEPT:
 * Consensus algorithms enable multiple agents to agree on
 * shared decisions like test results, resource allocation,
 * or system state despite failures and network issues.
 *
 * BULLET POINTS:
 * - Voting mechanisms
 * - Quorum-based decisions
 * - Leader election
 * - State agreement
 * - Fault tolerance
 *
 * EXAMPLES:
 * - Agree on test pass/fail
 * - Elect coordinator agent
 * - Synchronize test state
 */

// ============================================
// 1. Consensus Types
// ============================================

interface ConsensusProposal<T> {
  id: string;
  proposer: string;
  value: T;
  timestamp: Date;
  round: number;
}

interface Vote<T> {
  proposalId: string;
  voter: string;
  value: T;
  timestamp: Date;
}

interface ConsensusResult<T> {
  proposalId: string;
  decided: boolean;
  value?: T;
  votes: Vote<T>[];
  round: number;
  timestamp: Date;
}

interface AgentNode {
  id: string;
  status: 'active' | 'suspected' | 'failed';
  lastSeen: Date;
  isLeader: boolean;
}

// ============================================
// 2. Voting Consensus
// ============================================

class VotingConsensus<T> {
  private nodes: Map<string, AgentNode> = new Map();
  private proposals: Map<string, ConsensusProposal<T>> = new Map();
  private votes: Map<string, Vote<T>[]> = new Map();
  private quorumSize: number;

  constructor(quorumPercentage = 0.5) {
    this.quorumSize = quorumPercentage;
  }

  registerNode(nodeId: string): void {
    this.nodes.set(nodeId, {
      id: nodeId,
      status: 'active',
      lastSeen: new Date(),
      isLeader: false,
    });
  }

  unregisterNode(nodeId: string): void {
    this.nodes.delete(nodeId);
  }

  propose(proposer: string, value: T): ConsensusProposal<T> {
    const proposal: ConsensusProposal<T> = {
      id: `PROP-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      proposer,
      value,
      timestamp: new Date(),
      round: 1,
    };

    this.proposals.set(proposal.id, proposal);
    this.votes.set(proposal.id, []);

    console.log(`Proposal ${proposal.id} created by ${proposer}`);
    return proposal;
  }

  vote(proposalId: string, voter: string, value: T): boolean {
    const proposal = this.proposals.get(proposalId);
    if (!proposal) {
      console.log(`Proposal ${proposalId} not found`);
      return false;
    }

    const node = this.nodes.get(voter);
    if (!node || node.status !== 'active') {
      console.log(`Voter ${voter} not active`);
      return false;
    }

    // Check if already voted
    const existingVotes = this.votes.get(proposalId) || [];
    if (existingVotes.some(v => v.voter === voter)) {
      console.log(`${voter} already voted on ${proposalId}`);
      return false;
    }

    const vote: Vote<T> = {
      proposalId,
      voter,
      value,
      timestamp: new Date(),
    };

    existingVotes.push(vote);
    this.votes.set(proposalId, existingVotes);

    console.log(`${voter} voted on ${proposalId}`);
    return true;
  }

  checkConsensus(proposalId: string): ConsensusResult<T> {
    const proposal = this.proposals.get(proposalId);
    const votes = this.votes.get(proposalId) || [];

    if (!proposal) {
      return {
        proposalId,
        decided: false,
        votes: [],
        round: 0,
        timestamp: new Date(),
      };
    }

    const activeNodes = Array.from(this.nodes.values()).filter(n => n.status === 'active');
    const quorum = Math.ceil(activeNodes.length * this.quorumSize);

    // Count votes by value
    const voteCounts = new Map<string, { value: T; count: number }>();
    for (const vote of votes) {
      const key = JSON.stringify(vote.value);
      const existing = voteCounts.get(key);
      if (existing) {
        existing.count++;
      } else {
        voteCounts.set(key, { value: vote.value, count: 1 });
      }
    }

    // Find majority
    let decided = false;
    let decidedValue: T | undefined;

    for (const [, { value, count }] of voteCounts) {
      if (count >= quorum) {
        decided = true;
        decidedValue = value;
        break;
      }
    }

    return {
      proposalId,
      decided,
      value: decidedValue,
      votes,
      round: proposal.round,
      timestamp: new Date(),
    };
  }

  getActiveNodes(): AgentNode[] {
    return Array.from(this.nodes.values()).filter(n => n.status === 'active');
  }
}

// ============================================
// 3. Leader Election
// ============================================

class LeaderElection {
  private nodes: Map<string, AgentNode> = new Map();
  private currentLeader: string | null = null;
  private electionInProgress = false;
  private term = 0;

  registerNode(nodeId: string): void {
    this.nodes.set(nodeId, {
      id: nodeId,
      status: 'active',
      lastSeen: new Date(),
      isLeader: false,
    });
  }

  async electLeader(): Promise<string | null> {
    if (this.electionInProgress) {
      console.log('Election already in progress');
      return this.currentLeader;
    }

    this.electionInProgress = true;
    this.term++;

    console.log(`Starting election for term ${this.term}`);

    const activeNodes = Array.from(this.nodes.values())
      .filter(n => n.status === 'active')
      .sort((a, b) => a.id.localeCompare(b.id)); // Deterministic ordering

    if (activeNodes.length === 0) {
      this.electionInProgress = false;
      return null;
    }

    // Simple: highest ID wins (could use more sophisticated algorithm)
    const newLeader = activeNodes[activeNodes.length - 1];

    // Update leader status
    for (const node of this.nodes.values()) {
      node.isLeader = node.id === newLeader.id;
    }

    this.currentLeader = newLeader.id;
    this.electionInProgress = false;

    console.log(`Leader elected: ${this.currentLeader} (term ${this.term})`);
    return this.currentLeader;
  }

  getLeader(): string | null {
    return this.currentLeader;
  }

  isLeader(nodeId: string): boolean {
    return this.currentLeader === nodeId;
  }

  reportNodeFailure(nodeId: string): void {
    const node = this.nodes.get(nodeId);
    if (node) {
      node.status = 'failed';

      // Trigger re-election if leader failed
      if (nodeId === this.currentLeader) {
        console.log('Leader failed, triggering re-election');
        this.currentLeader = null;
        this.electLeader();
      }
    }
  }

  getTerm(): number {
    return this.term;
  }
}

// ============================================
// 4. Test Result Consensus
// ============================================

interface TestResultVote {
  testId: string;
  result: 'pass' | 'fail' | 'flaky';
  confidence: number;
  evidence: string[];
}

class TestResultConsensus {
  private consensus: VotingConsensus<TestResultVote>;
  private resultHistory: Map<string, ConsensusResult<TestResultVote>[]> = new Map();

  constructor() {
    this.consensus = new VotingConsensus<TestResultVote>(0.6); // 60% quorum
  }

  registerAgent(agentId: string): void {
    this.consensus.registerNode(agentId);
  }

  proposeResult(agentId: string, testId: string, result: 'pass' | 'fail' | 'flaky', evidence: string[]): string {
    const vote: TestResultVote = {
      testId,
      result,
      confidence: this.calculateConfidence(result, evidence),
      evidence,
    };

    const proposal = this.consensus.propose(agentId, vote);
    return proposal.id;
  }

  voteOnResult(proposalId: string, agentId: string, result: 'pass' | 'fail' | 'flaky', evidence: string[]): boolean {
    const vote: TestResultVote = {
      testId: '', // Will be filled from proposal
      result,
      confidence: this.calculateConfidence(result, evidence),
      evidence,
    };

    return this.consensus.vote(proposalId, agentId, vote);
  }

  getConsensusResult(proposalId: string): ConsensusResult<TestResultVote> {
    return this.consensus.checkConsensus(proposalId);
  }

  private calculateConfidence(result: 'pass' | 'fail' | 'flaky', evidence: string[]): number {
    let confidence = 0.5;

    // More evidence = higher confidence
    confidence += Math.min(0.3, evidence.length * 0.1);

    // Flaky results have lower confidence
    if (result === 'flaky') {
      confidence *= 0.7;
    }

    return Math.min(1, confidence);
  }

  // Detect flaky tests through consensus history
  detectFlakyTest(testId: string): boolean {
    const history = this.resultHistory.get(testId) || [];

    if (history.length < 3) return false;

    const results = history
      .filter(h => h.decided && h.value)
      .map(h => h.value!.result);

    // If results vary, test is flaky
    const uniqueResults = new Set(results);
    return uniqueResults.size > 1;
  }
}

// ============================================
// 5. State Synchronization
// ============================================

interface AgentState {
  agentId: string;
  version: number;
  data: Record<string, any>;
  timestamp: Date;
}

class StateSynchronizer {
  private states: Map<string, AgentState> = new Map();
  private globalVersion = 0;

  updateState(agentId: string, data: Record<string, any>): AgentState {
    this.globalVersion++;

    const state: AgentState = {
      agentId,
      version: this.globalVersion,
      data,
      timestamp: new Date(),
    };

    this.states.set(agentId, state);
    return state;
  }

  getState(agentId: string): AgentState | null {
    return this.states.get(agentId) || null;
  }

  getAllStates(): AgentState[] {
    return Array.from(this.states.values());
  }

  // Merge states from multiple agents
  mergeStates(): Record<string, any> {
    const merged: Record<string, any> = {};

    // Sort by version to apply in order
    const sortedStates = this.getAllStates().sort((a, b) => a.version - b.version);

    for (const state of sortedStates) {
      Object.assign(merged, state.data);
    }

    return merged;
  }

  // Check if all agents have consistent state
  checkConsistency(): { consistent: boolean; conflicts: string[] } {
    const conflicts: string[] = [];
    const keyValues = new Map<string, { value: any; agents: string[] }>();

    for (const state of this.states.values()) {
      for (const [key, value] of Object.entries(state.data)) {
        const existing = keyValues.get(key);
        if (existing) {
          if (JSON.stringify(existing.value) !== JSON.stringify(value)) {
            conflicts.push(`Key '${key}' has conflicting values`);
          }
          existing.agents.push(state.agentId);
        } else {
          keyValues.set(key, { value, agents: [state.agentId] });
        }
      }
    }

    return {
      consistent: conflicts.length === 0,
      conflicts,
    };
  }

  getGlobalVersion(): number {
    return this.globalVersion;
  }
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleConsensus() {
  console.log('='.repeat(50));
  console.log('🤝 MULTI-AGENT CONSENSUS');
  console.log('='.repeat(50));

  // 1. Voting Consensus
  console.log('\n1️⃣ Voting Consensus:');
  const voting = new VotingConsensus<string>(0.5);

  voting.registerNode('agent-1');
  voting.registerNode('agent-2');
  voting.registerNode('agent-3');

  const proposal = voting.propose('agent-1', 'Use Playwright for E2E');
  voting.vote(proposal.id, 'agent-1', 'Use Playwright for E2E');
  voting.vote(proposal.id, 'agent-2', 'Use Playwright for E2E');
  voting.vote(proposal.id, 'agent-3', 'Use Cypress for E2E');

  const result = voting.checkConsensus(proposal.id);
  console.log(`   Decided: ${result.decided}`);
  console.log(`   Value: ${result.value}`);
  console.log(`   Votes: ${result.votes.length}`);

  // 2. Leader Election
  console.log('\n2️⃣ Leader Election:');
  const election = new LeaderElection();

  election.registerNode('agent-1');
  election.registerNode('agent-2');
  election.registerNode('agent-3');

  const leader = await election.electLeader();
  console.log(`   Leader: ${leader}`);
  console.log(`   Term: ${election.getTerm()}`);

  // Simulate leader failure
  election.reportNodeFailure(leader!);
  const newLeader = election.getLeader();
  console.log(`   New Leader: ${newLeader}`);

  // 3. Test Result Consensus
  console.log('\n3️⃣ Test Result Consensus:');
  const testConsensus = new TestResultConsensus();

  testConsensus.registerAgent('agent-1');
  testConsensus.registerAgent('agent-2');
  testConsensus.registerAgent('agent-3');

  const testProposal = testConsensus.proposeResult(
    'agent-1',
    'login-test',
    'pass',
    ['Screenshot matches', 'No errors in console']
  );

  testConsensus.voteOnResult(testProposal, 'agent-2', 'pass', ['All assertions passed']);
  testConsensus.voteOnResult(testProposal, 'agent-3', 'pass', ['Response time OK']);

  const testResult = testConsensus.getConsensusResult(testProposal);
  console.log(`   Test decided: ${testResult.decided}`);
  console.log(`   Result: ${testResult.value?.result}`);

  // 4. State Synchronization
  console.log('\n4️⃣ State Synchronization:');
  const sync = new StateSynchronizer();

  sync.updateState('agent-1', { testsRun: 10, testsPassed: 9 });
  sync.updateState('agent-2', { testsRun: 15, testsPassed: 14 });
  sync.updateState('agent-3', { testsRun: 8, testsPassed: 8 });

  const merged = sync.mergeStates();
  console.log(`   Merged state:`, merged);

  const consistency = sync.checkConsistency();
  console.log(`   Consistent: ${consistency.consistent}`);
}

/**
 * EXERCISE:
 * 1. Implement Raft consensus
 * 2. Add Byzantine fault tolerance
 * 3. Create optimistic concurrency
 * 4. Implement conflict-free replicated data types
 * 5. Add consensus timeout handling
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle network partitions?
 * A1: Use quorum-based decisions so majority
 *     partition can make progress. Minority
 *     partition blocks until reconnected.
 *
 * Q2: How do you ensure consistency with failures?
 * A2: Use write-ahead logging, replicate to
 *     quorum before acknowledging, and use
 *     leader-based coordination.
 */

/**
 * LEARNING:
 * - Quorum ensures majority agreement
 * - Leader election provides coordination
 * - State sync maintains consistency
 * - Fault tolerance handles failures
 *
 * ONE LINER:
 * "Consensus: Many agents, one truth."
 */

export { VotingConsensus, LeaderElection, TestResultConsensus, StateSynchronizer };
