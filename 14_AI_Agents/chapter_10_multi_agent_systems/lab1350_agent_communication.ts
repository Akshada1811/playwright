/**
 * Lab 1350: Multi-Agent Communication Patterns
 *
 * CONCEPT:
 * Agent communication enables multiple AI agents to collaborate
 * on testing tasks. Agents exchange messages, share state, and
 * coordinate actions through well-defined protocols.
 *
 * BULLET POINTS:
 * - Message passing patterns
 * - Publish/subscribe systems
 * - Request/response protocols
 * - Event-driven communication
 * - State synchronization
 *
 * EXAMPLES:
 * - Test agents sharing results
 * - Coordinator broadcasting tasks
 * - Agents negotiating resources
 */

// ============================================
// 1. Message Types
// ============================================

interface AgentMessage {
  id: string;
  type: MessageType;
  sender: string;
  recipient: string | 'broadcast';
  timestamp: Date;
  payload: any;
  correlationId?: string;
  replyTo?: string;
  ttl?: number; // milliseconds
}

type MessageType =
  | 'task_assignment'
  | 'task_result'
  | 'status_update'
  | 'resource_request'
  | 'resource_response'
  | 'heartbeat'
  | 'error'
  | 'query'
  | 'response';

interface TaskAssignmentPayload {
  taskId: string;
  taskType: string;
  priority: number;
  deadline?: Date;
  parameters: Record<string, any>;
}

interface TaskResultPayload {
  taskId: string;
  status: 'success' | 'failure' | 'partial';
  result: any;
  duration: number;
  errors?: string[];
}

interface StatusUpdatePayload {
  agentId: string;
  status: 'idle' | 'busy' | 'error' | 'offline';
  currentTask?: string;
  capacity: number;
  metrics: Record<string, number>;
}

interface ResourceRequestPayload {
  resourceType: string;
  quantity: number;
  priority: number;
  duration: number;
}

// ============================================
// 2. Message Bus
// ============================================

type MessageHandler = (message: AgentMessage) => Promise<void>;

class MessageBus {
  private subscribers: Map<string, Set<MessageHandler>> = new Map();
  private agentHandlers: Map<string, MessageHandler> = new Map();
  private messageQueue: AgentMessage[] = [];
  private processing = false;

  subscribe(topic: string, handler: MessageHandler): () => void {
    if (!this.subscribers.has(topic)) {
      this.subscribers.set(topic, new Set());
    }
    this.subscribers.get(topic)!.add(handler);

    // Return unsubscribe function
    return () => {
      this.subscribers.get(topic)?.delete(handler);
    };
  }

  registerAgent(agentId: string, handler: MessageHandler): void {
    this.agentHandlers.set(agentId, handler);
  }

  unregisterAgent(agentId: string): void {
    this.agentHandlers.delete(agentId);
  }

  async publish(message: AgentMessage): Promise<void> {
    this.messageQueue.push(message);
    await this.processQueue();
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()!;

      // Check TTL
      if (message.ttl) {
        const age = Date.now() - message.timestamp.getTime();
        if (age > message.ttl) {
          console.log(`Message ${message.id} expired`);
          continue;
        }
      }

      // Deliver to specific recipient or broadcast
      if (message.recipient === 'broadcast') {
        await this.broadcast(message);
      } else {
        await this.deliver(message);
      }
    }

    this.processing = false;
  }

  private async deliver(message: AgentMessage): Promise<void> {
    const handler = this.agentHandlers.get(message.recipient);
    if (handler) {
      try {
        await handler(message);
      } catch (error) {
        console.error(`Error delivering to ${message.recipient}:`, error);
      }
    }
  }

  private async broadcast(message: AgentMessage): Promise<void> {
    // Notify topic subscribers
    const handlers = this.subscribers.get(message.type) || new Set();

    // Also notify all agents except sender
    for (const [agentId, handler] of this.agentHandlers) {
      if (agentId !== message.sender) {
        handlers.add(handler);
      }
    }

    const promises = Array.from(handlers).map(handler =>
      handler(message).catch(err => console.error('Broadcast error:', err))
    );

    await Promise.all(promises);
  }
}

// ============================================
// 3. Communication Protocol
// ============================================

class AgentCommunicator {
  private agentId: string;
  private bus: MessageBus;
  private pendingRequests: Map<string, {
    resolve: (value: any) => void;
    reject: (error: any) => void;
    timeout: NodeJS.Timeout;
  }> = new Map();

  constructor(agentId: string, bus: MessageBus) {
    this.agentId = agentId;
    this.bus = bus;

    // Register message handler
    this.bus.registerAgent(agentId, this.handleMessage.bind(this));
  }

  // Send message and wait for response
  async request(
    recipient: string,
    type: MessageType,
    payload: any,
    timeout = 30000
  ): Promise<any> {
    const messageId = this.generateId();

    const message: AgentMessage = {
      id: messageId,
      type,
      sender: this.agentId,
      recipient,
      timestamp: new Date(),
      payload,
      correlationId: messageId,
    };

    return new Promise((resolve, reject) => {
      const timeoutHandle = setTimeout(() => {
        this.pendingRequests.delete(messageId);
        reject(new Error(`Request ${messageId} timed out`));
      }, timeout);

      this.pendingRequests.set(messageId, {
        resolve,
        reject,
        timeout: timeoutHandle,
      });

      this.bus.publish(message);
    });
  }

  // Send message without waiting for response
  async send(
    recipient: string | 'broadcast',
    type: MessageType,
    payload: any
  ): Promise<void> {
    const message: AgentMessage = {
      id: this.generateId(),
      type,
      sender: this.agentId,
      recipient,
      timestamp: new Date(),
      payload,
    };

    await this.bus.publish(message);
  }

  // Reply to a message
  async reply(originalMessage: AgentMessage, payload: any): Promise<void> {
    const response: AgentMessage = {
      id: this.generateId(),
      type: 'response',
      sender: this.agentId,
      recipient: originalMessage.sender,
      timestamp: new Date(),
      payload,
      correlationId: originalMessage.correlationId,
      replyTo: originalMessage.id,
    };

    await this.bus.publish(response);
  }

  // Broadcast to all agents
  async broadcast(type: MessageType, payload: any): Promise<void> {
    await this.send('broadcast', type, payload);
  }

  private async handleMessage(message: AgentMessage): Promise<void> {
    // Check if this is a response to a pending request
    if (message.correlationId && this.pendingRequests.has(message.correlationId)) {
      const pending = this.pendingRequests.get(message.correlationId)!;
      clearTimeout(pending.timeout);
      this.pendingRequests.delete(message.correlationId);

      if (message.type === 'error') {
        pending.reject(new Error(message.payload.error));
      } else {
        pending.resolve(message.payload);
      }
      return;
    }

    // Handle incoming message (override in subclass)
    await this.onMessage(message);
  }

  // Override this method to handle incoming messages
  protected async onMessage(message: AgentMessage): Promise<void> {
    console.log(`${this.agentId} received: ${message.type} from ${message.sender}`);
  }

  private generateId(): string {
    return `${this.agentId}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  }

  dispose(): void {
    this.bus.unregisterAgent(this.agentId);
    for (const [, pending] of this.pendingRequests) {
      clearTimeout(pending.timeout);
      pending.reject(new Error('Agent disposed'));
    }
    this.pendingRequests.clear();
  }
}

// ============================================
// 4. Test Agent Implementation
// ============================================

class TestExecutionAgent extends AgentCommunicator {
  private status: 'idle' | 'busy' | 'error' = 'idle';
  private currentTask: string | null = null;
  private completedTasks = 0;

  constructor(agentId: string, bus: MessageBus) {
    super(agentId, bus);
    this.startHeartbeat();
  }

  protected async onMessage(message: AgentMessage): Promise<void> {
    switch (message.type) {
      case 'task_assignment':
        await this.handleTaskAssignment(message);
        break;
      case 'query':
        await this.handleQuery(message);
        break;
      case 'status_update':
        // Handle status updates from other agents
        break;
    }
  }

  private async handleTaskAssignment(message: AgentMessage): Promise<void> {
    const task = message.payload as TaskAssignmentPayload;

    if (this.status === 'busy') {
      await this.reply(message, {
        accepted: false,
        reason: 'Agent is busy',
      });
      return;
    }

    // Accept task
    this.status = 'busy';
    this.currentTask = task.taskId;

    await this.reply(message, { accepted: true });

    // Execute task
    try {
      const result = await this.executeTask(task);

      // Send result
      await this.send(message.sender, 'task_result', {
        taskId: task.taskId,
        status: 'success',
        result,
        duration: 1000, // Simulated
      } as TaskResultPayload);

      this.completedTasks++;
    } catch (error) {
      await this.send(message.sender, 'task_result', {
        taskId: task.taskId,
        status: 'failure',
        result: null,
        duration: 0,
        errors: [(error as Error).message],
      } as TaskResultPayload);
    } finally {
      this.status = 'idle';
      this.currentTask = null;
    }
  }

  private async executeTask(task: TaskAssignmentPayload): Promise<any> {
    // Simulate task execution
    console.log(`Executing task: ${task.taskId}`);
    await new Promise(resolve => setTimeout(resolve, 100));
    return { executed: true, taskType: task.taskType };
  }

  private async handleQuery(message: AgentMessage): Promise<void> {
    await this.reply(message, {
      status: this.status,
      currentTask: this.currentTask,
      completedTasks: this.completedTasks,
    });
  }

  private startHeartbeat(): void {
    setInterval(() => {
      this.broadcast('heartbeat', {
        agentId: this.agentId,
        status: this.status,
        timestamp: new Date(),
      });
    }, 5000);
  }
}

// ============================================
// 5. Coordinator Agent
// ============================================

class CoordinatorAgent extends AgentCommunicator {
  private agents: Map<string, AgentStatus> = new Map();
  private taskQueue: TaskAssignmentPayload[] = [];

  constructor(bus: MessageBus) {
    super('coordinator', bus);

    // Subscribe to heartbeats
    bus.subscribe('heartbeat', this.handleHeartbeat.bind(this));
  }

  protected async onMessage(message: AgentMessage): Promise<void> {
    switch (message.type) {
      case 'task_result':
        await this.handleTaskResult(message);
        break;
      case 'status_update':
        this.updateAgentStatus(message.sender, message.payload);
        break;
    }
  }

  private async handleHeartbeat(message: AgentMessage): Promise<void> {
    this.updateAgentStatus(message.sender, message.payload);
  }

  private updateAgentStatus(agentId: string, status: any): void {
    this.agents.set(agentId, {
      agentId,
      status: status.status,
      lastSeen: new Date(),
      currentTask: status.currentTask,
    });
  }

  async assignTask(task: TaskAssignmentPayload): Promise<boolean> {
    // Find available agent
    const availableAgent = this.findAvailableAgent();

    if (!availableAgent) {
      this.taskQueue.push(task);
      console.log(`Task ${task.taskId} queued - no available agents`);
      return false;
    }

    try {
      const response = await this.request(
        availableAgent,
        'task_assignment',
        task,
        10000
      );

      if (response.accepted) {
        console.log(`Task ${task.taskId} assigned to ${availableAgent}`);
        return true;
      } else {
        this.taskQueue.push(task);
        return false;
      }
    } catch (error) {
      this.taskQueue.push(task);
      return false;
    }
  }

  private findAvailableAgent(): string | null {
    for (const [agentId, status] of this.agents) {
      if (agentId !== 'coordinator' && status.status === 'idle') {
        return agentId;
      }
    }
    return null;
  }

  private async handleTaskResult(message: AgentMessage): Promise<void> {
    const result = message.payload as TaskResultPayload;
    console.log(`Task ${result.taskId} completed: ${result.status}`);

    // Process queued tasks
    if (this.taskQueue.length > 0) {
      const nextTask = this.taskQueue.shift()!;
      await this.assignTask(nextTask);
    }
  }

  getAgentStatuses(): AgentStatus[] {
    return Array.from(this.agents.values());
  }
}

interface AgentStatus {
  agentId: string;
  status: string;
  lastSeen: Date;
  currentTask?: string;
}

// ============================================
// 6. Example Usage
// ============================================

async function exampleAgentCommunication() {
  console.log('='.repeat(50));
  console.log('📡 MULTI-AGENT COMMUNICATION');
  console.log('='.repeat(50));

  // Create message bus
  const bus = new MessageBus();

  // Create coordinator
  const coordinator = new CoordinatorAgent(bus);

  // Create test execution agents
  const agent1 = new TestExecutionAgent('agent-1', bus);
  const agent2 = new TestExecutionAgent('agent-2', bus);

  // Wait for heartbeats
  await new Promise(resolve => setTimeout(resolve, 100));

  console.log('\n1️⃣ Assigning tasks...');

  // Assign tasks
  await coordinator.assignTask({
    taskId: 'TASK-001',
    taskType: 'e2e_test',
    priority: 1,
    parameters: { testFile: 'login.spec.ts' },
  });

  await coordinator.assignTask({
    taskId: 'TASK-002',
    taskType: 'api_test',
    priority: 2,
    parameters: { endpoint: '/api/users' },
  });

  // Wait for execution
  await new Promise(resolve => setTimeout(resolve, 500));

  console.log('\n2️⃣ Agent Statuses:');
  coordinator.getAgentStatuses().forEach(s =>
    console.log(`   - ${s.agentId}: ${s.status}`)
  );

  // Cleanup
  agent1.dispose();
  agent2.dispose();
  coordinator.dispose();

  console.log('\n✅ Communication demo complete!');
}

/**
 * EXERCISE:
 * 1. Add message persistence
 * 2. Implement message priorities
 * 3. Add encryption for messages
 * 4. Create message replay
 * 5. Implement dead letter queue
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle message delivery failures?
 * A1: Implement retry with exponential backoff,
 *     dead letter queues for failed messages,
 *     and acknowledgment protocols.
 *
 * Q2: How do you ensure message ordering?
 * A2: Use sequence numbers, single-threaded
 *     processing per agent, or implement
 *     causal ordering with vector clocks.
 */

/**
 * LEARNING:
 * - Message bus decouples agents
 * - Request/response enables synchronous calls
 * - Heartbeats detect agent failures
 * - Correlation IDs track conversations
 *
 * ONE LINER:
 * "Agent communication: The nervous system of multi-agent testing."
 */

export { MessageBus, AgentCommunicator, TestExecutionAgent, CoordinatorAgent };
