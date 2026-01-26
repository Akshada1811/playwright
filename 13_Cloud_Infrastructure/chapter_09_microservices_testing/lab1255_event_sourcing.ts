/**
 * Lab 1255: Event Sourcing Testing
 *
 * CONCEPT:
 * Event sourcing stores state as a sequence of events. Testing
 * ensures events are stored correctly, state can be rebuilt from
 * events, and projections are accurate.
 *
 * BULLET POINTS:
 * - Event store testing
 * - State reconstruction testing
 * - Projection testing
 * - Event versioning
 * - Snapshot testing
 *
 * EXAMPLES:
 * - Order aggregate events
 * - Account balance from transactions
 * - Audit trail verification
 */

// ============================================
// 1. Event Types
// ============================================

interface DomainEvent {
  eventId: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, any>;
  timestamp: Date;
  version: number;
}

interface EventStore {
  append(event: DomainEvent): Promise<void>;
  getEvents(aggregateId: string): Promise<DomainEvent[]>;
  getEventsByType(eventType: string): Promise<DomainEvent[]>;
}

// ============================================
// 2. In-Memory Event Store
// ============================================

class InMemoryEventStore implements EventStore {
  private events: DomainEvent[] = [];

  async append(event: DomainEvent): Promise<void> {
    this.events.push(event);
    console.log(`📝 Event stored: ${event.eventType} (${event.aggregateId})`);
  }

  async getEvents(aggregateId: string): Promise<DomainEvent[]> {
    return this.events
      .filter(e => e.aggregateId === aggregateId)
      .sort((a, b) => a.version - b.version);
  }

  async getEventsByType(eventType: string): Promise<DomainEvent[]> {
    return this.events.filter(e => e.eventType === eventType);
  }

  getAllEvents(): DomainEvent[] {
    return [...this.events];
  }
}

// ============================================
// 3. Order Aggregate (Event Sourced)
// ============================================

interface OrderState {
  orderId: string;
  status: string;
  items: { productId: string; quantity: number }[];
  total: number;
}

class OrderAggregate {
  private state: OrderState | null = null;
  private events: DomainEvent[] = [];
  private version: number = 0;

  // Apply event to state
  private apply(event: DomainEvent): void {
    switch (event.eventType) {
      case 'OrderCreated':
        this.state = {
          orderId: event.aggregateId,
          status: 'created',
          items: event.payload.items,
          total: event.payload.total,
        };
        break;
      case 'OrderConfirmed':
        if (this.state) this.state.status = 'confirmed';
        break;
      case 'OrderShipped':
        if (this.state) this.state.status = 'shipped';
        break;
      case 'OrderCancelled':
        if (this.state) this.state.status = 'cancelled';
        break;
    }
    this.version = event.version;
  }

  // Load from events
  loadFromHistory(events: DomainEvent[]): void {
    for (const event of events) {
      this.apply(event);
      this.events.push(event);
    }
    console.log(`📂 Loaded ${events.length} events, version: ${this.version}`);
  }

  // Create order
  createOrder(orderId: string, items: any[], total: number): DomainEvent {
    const event: DomainEvent = {
      eventId: `evt_${Date.now()}`,
      aggregateId: orderId,
      eventType: 'OrderCreated',
      payload: { items, total },
      timestamp: new Date(),
      version: this.version + 1,
    };
    this.apply(event);
    this.events.push(event);
    return event;
  }

  // Confirm order
  confirmOrder(): DomainEvent | null {
    if (!this.state || this.state.status !== 'created') return null;

    const event: DomainEvent = {
      eventId: `evt_${Date.now()}`,
      aggregateId: this.state.orderId,
      eventType: 'OrderConfirmed',
      payload: {},
      timestamp: new Date(),
      version: this.version + 1,
    };
    this.apply(event);
    this.events.push(event);
    return event;
  }

  getState(): OrderState | null {
    return this.state;
  }

  getUncommittedEvents(): DomainEvent[] {
    return [...this.events];
  }
}

// ============================================
// 4. Event Sourcing Test Helper
// ============================================

class EventSourcingTestHelper {
  private eventStore: EventStore;

  constructor(eventStore: EventStore) {
    this.eventStore = eventStore;
  }

  // Test event storage
  async testEventStorage(event: DomainEvent): Promise<boolean> {
    console.log('\n🧪 Testing event storage...');

    await this.eventStore.append(event);
    const events = await this.eventStore.getEvents(event.aggregateId);

    const stored = events.some(e => e.eventId === event.eventId);
    console.log(`   ${stored ? '✅' : '❌'} Event stored: ${stored ? 'PASS' : 'FAIL'}`);

    return stored;
  }

  // Test state reconstruction
  async testStateReconstruction(aggregateId: string): Promise<boolean> {
    console.log('\n🧪 Testing state reconstruction...');

    const events = await this.eventStore.getEvents(aggregateId);
    const aggregate = new OrderAggregate();
    aggregate.loadFromHistory(events);

    const state = aggregate.getState();
    const reconstructed = state !== null;

    console.log(`   State: ${state ? JSON.stringify(state) : 'null'}`);
    console.log(`   ${reconstructed ? '✅' : '❌'} Reconstruction: ${reconstructed ? 'PASS' : 'FAIL'}`);

    return reconstructed;
  }

  // Test event ordering
  async testEventOrdering(aggregateId: string): Promise<boolean> {
    console.log('\n🧪 Testing event ordering...');

    const events = await this.eventStore.getEvents(aggregateId);

    let ordered = true;
    for (let i = 1; i < events.length; i++) {
      if (events[i].version <= events[i - 1].version) {
        ordered = false;
        break;
      }
    }

    console.log(`   Events: ${events.length}, Ordered: ${ordered}`);
    console.log(`   ${ordered ? '✅' : '❌'} Ordering: ${ordered ? 'PASS' : 'FAIL'}`);

    return ordered;
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleEventSourcingTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('📜 EVENT SOURCING TESTING');
  console.log('='.repeat(50));

  const eventStore = new InMemoryEventStore();
  const tester = new EventSourcingTestHelper(eventStore);

  // Create order aggregate
  console.log('\n1️⃣ Creating Order Events:\n');
  const order = new OrderAggregate();
  const createEvent = order.createOrder('ORD-001', [{ productId: 'P1', quantity: 2 }], 99.99);
  await eventStore.append(createEvent);

  const confirmEvent = order.confirmOrder();
  if (confirmEvent) await eventStore.append(confirmEvent);

  // Test storage
  await tester.testEventStorage({
    eventId: 'evt_test',
    aggregateId: 'ORD-002',
    eventType: 'OrderCreated',
    payload: { items: [], total: 0 },
    timestamp: new Date(),
    version: 1,
  });

  // Test reconstruction
  await tester.testStateReconstruction('ORD-001');

  // Test ordering
  await tester.testEventOrdering('ORD-001');
}

// Run example
exampleEventSourcingTesting();

/**
 * EXERCISE:
 * 1. Test event storage
 * 2. Test state reconstruction
 * 3. Test event ordering
 * 4. Test projections
 * 5. Test snapshots
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test event sourced aggregates?
 * A1: Given events → When command → Then new events.
 *     Load history, execute command, verify emitted events.
 *
 * Q2: How do you test projections?
 * A2: Feed events to projection, verify read model state.
 *     Test with various event sequences.
 */

/**
 * LEARNING:
 * - Test event storage and retrieval
 * - Verify state reconstruction from events
 * - Test event ordering and versioning
 * - Test projections separately
 *
 * ONE LINER:
 * "Event sourcing: Every change is a story, test the narrative."
 */

export { InMemoryEventStore, OrderAggregate, EventSourcingTestHelper };
