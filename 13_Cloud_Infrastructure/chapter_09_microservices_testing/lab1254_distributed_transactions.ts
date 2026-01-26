/**
 * Lab 1254: Distributed Transaction Testing
 *
 * CONCEPT:
 * Distributed transactions span multiple services/databases. Testing
 * ensures data consistency across services, proper rollback on failures,
 * and handling of partial failures.
 *
 * BULLET POINTS:
 * - Two-phase commit (2PC) testing
 * - Eventual consistency verification
 * - Compensation transaction testing
 * - Timeout and failure handling
 * - Data consistency validation
 *
 * EXAMPLES:
 * - Order creation across services
 * - Payment processing
 * - Inventory reservation
 */

// ============================================
// 1. Transaction Participant
// ============================================

interface TransactionParticipant {
  name: string;
  prepare(): Promise<boolean>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

interface TransactionResult {
  transactionId: string;
  status: 'committed' | 'rolled_back' | 'failed';
  participants: { name: string; status: string }[];
  duration: number;
}

// ============================================
// 2. Two-Phase Commit Coordinator
// ============================================

class TwoPhaseCommitCoordinator {
  private participants: TransactionParticipant[] = [];
  private transactionLog: Map<string, TransactionResult> = new Map();

  // Add participant
  addParticipant(participant: TransactionParticipant): void {
    this.participants.push(participant);
  }

  // Execute distributed transaction
  async execute(transactionId: string): Promise<TransactionResult> {
    console.log(`\n🔄 Starting transaction: ${transactionId}`);
    const startTime = Date.now();
    const participantResults: { name: string; status: string }[] = [];

    // Phase 1: Prepare
    console.log('\n📋 Phase 1: PREPARE');
    const prepareResults: boolean[] = [];

    for (const participant of this.participants) {
      try {
        const ready = await participant.prepare();
        prepareResults.push(ready);
        participantResults.push({ name: participant.name, status: ready ? 'prepared' : 'prepare_failed' });
        console.log(`   ${participant.name}: ${ready ? '✅ Ready' : '❌ Not ready'}`);
      } catch (error) {
        prepareResults.push(false);
        participantResults.push({ name: participant.name, status: 'prepare_error' });
        console.log(`   ${participant.name}: ❌ Error`);
      }
    }

    // Check if all prepared
    const allPrepared = prepareResults.every(r => r);

    // Phase 2: Commit or Rollback
    if (allPrepared) {
      console.log('\n✅ Phase 2: COMMIT');
      for (const participant of this.participants) {
        await participant.commit();
        const idx = participantResults.findIndex(p => p.name === participant.name);
        participantResults[idx].status = 'committed';
        console.log(`   ${participant.name}: Committed`);
      }
    } else {
      console.log('\n⏪ Phase 2: ROLLBACK');
      for (const participant of this.participants) {
        await participant.rollback();
        const idx = participantResults.findIndex(p => p.name === participant.name);
        participantResults[idx].status = 'rolled_back';
        console.log(`   ${participant.name}: Rolled back`);
      }
    }

    const result: TransactionResult = {
      transactionId,
      status: allPrepared ? 'committed' : 'rolled_back',
      participants: participantResults,
      duration: Date.now() - startTime,
    };

    this.transactionLog.set(transactionId, result);
    console.log(`\n📊 Transaction ${transactionId}: ${result.status.toUpperCase()}`);

    return result;
  }

  // Get transaction result
  getTransaction(transactionId: string): TransactionResult | undefined {
    return this.transactionLog.get(transactionId);
  }
}

// ============================================
// 3. Mock Service Participants
// ============================================

class MockServiceParticipant implements TransactionParticipant {
  name: string;
  private shouldFail: boolean;
  private state: 'idle' | 'prepared' | 'committed' | 'rolled_back' = 'idle';

  constructor(name: string, shouldFail: boolean = false) {
    this.name = name;
    this.shouldFail = shouldFail;
  }

  async prepare(): Promise<boolean> {
    if (this.shouldFail) return false;
    this.state = 'prepared';
    return true;
  }

  async commit(): Promise<void> {
    this.state = 'committed';
  }

  async rollback(): Promise<void> {
    this.state = 'rolled_back';
  }

  getState(): string {
    return this.state;
  }
}

// ============================================
// 4. Distributed Transaction Test Helper
// ============================================

class DistributedTransactionTestHelper {
  // Test successful transaction
  async testSuccessfulTransaction(): Promise<boolean> {
    console.log('\n🧪 Testing successful distributed transaction...');

    const coordinator = new TwoPhaseCommitCoordinator();
    coordinator.addParticipant(new MockServiceParticipant('order-service'));
    coordinator.addParticipant(new MockServiceParticipant('payment-service'));
    coordinator.addParticipant(new MockServiceParticipant('inventory-service'));

    const result = await coordinator.execute('TXN-001');

    const passed = result.status === 'committed';
    console.log(`   ${passed ? '✅' : '❌'} Test: ${passed ? 'PASS' : 'FAIL'}`);
    return passed;
  }

  // Test rollback on failure
  async testRollbackOnFailure(): Promise<boolean> {
    console.log('\n🧪 Testing rollback on participant failure...');

    const coordinator = new TwoPhaseCommitCoordinator();
    coordinator.addParticipant(new MockServiceParticipant('order-service'));
    coordinator.addParticipant(new MockServiceParticipant('payment-service', true)); // Will fail
    coordinator.addParticipant(new MockServiceParticipant('inventory-service'));

    const result = await coordinator.execute('TXN-002');

    const passed = result.status === 'rolled_back';
    console.log(`   ${passed ? '✅' : '❌'} Test: ${passed ? 'PASS' : 'FAIL'}`);
    return passed;
  }

  // Test data consistency
  async testDataConsistency(services: MockServiceParticipant[]): Promise<boolean> {
    console.log('\n🧪 Testing data consistency across services...');

    const states = services.map(s => s.getState());
    const allSame = states.every(s => s === states[0]);

    console.log(`   States: ${states.join(', ')}`);
    console.log(`   ${allSame ? '✅' : '❌'} Consistency: ${allSame ? 'PASS' : 'FAIL'}`);

    return allSame;
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleDistributedTransactionTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔄 DISTRIBUTED TRANSACTION TESTING');
  console.log('='.repeat(50));

  const tester = new DistributedTransactionTestHelper();

  // Test successful transaction
  await tester.testSuccessfulTransaction();

  // Test rollback
  await tester.testRollbackOnFailure();
}

// Run example
exampleDistributedTransactionTesting();

/**
 * EXERCISE:
 * 1. Test successful 2PC transaction
 * 2. Test rollback on prepare failure
 * 3. Test timeout handling
 * 4. Verify data consistency
 * 5. Test compensation transactions
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is two-phase commit?
 * A1: Phase 1 (Prepare): All participants vote ready/not ready.
 *     Phase 2 (Commit/Rollback): If all ready, commit; else rollback.
 *
 * Q2: Why avoid distributed transactions in microservices?
 * A2: They create tight coupling, reduce availability, and are
 *     complex. Prefer eventual consistency with sagas instead.
 */

/**
 * LEARNING:
 * - Test both commit and rollback paths
 * - Verify all participants reach same state
 * - Test timeout and failure scenarios
 * - Consider eventual consistency alternatives
 *
 * ONE LINER:
 * "Distributed transactions: All or nothing, tested thoroughly."
 */

export { TwoPhaseCommitCoordinator, MockServiceParticipant, DistributedTransactionTestHelper };
