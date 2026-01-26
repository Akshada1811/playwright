/**
 * Lab 1298: Agent Collaboration in CrewAI
 *
 * CONCEPT:
 * Collaboration enables multiple agents to work together on complex
 * tasks. Agents share information, coordinate actions, and combine
 * their expertise to achieve goals no single agent could accomplish.
 *
 * BULLET POINTS:
 * - Shared memory: Common knowledge base
 * - Message passing: Agent-to-agent communication
 * - Coordination: Synchronizing actions
 * - Conflict resolution: Handling disagreements
 * - Collective output: Combining results
 *
 * EXAMPLES:
 * - Architect and Writer collaborate on test design
 * - Writer and Reviewer iterate on test quality
 * - Multiple Writers work on different test areas
 */

// ============================================
// 1. Collaboration Types
// ============================================

interface Message {
  id: string;
  from: string;
  to: string | 'broadcast';
  type: 'request' | 'response' | 'info' | 'feedback';
  content: any;
  timestamp: Date;
}

interface SharedContext {
  projectInfo: Record<string, any>;
  testPlan: TestPlanItem[];
  completedTasks: string[];
  sharedKnowledge: Map<string, any>;
}

interface TestPlanItem {
  id: string;
  description: string;
  assignedTo?: string;
  status: 'pending' | 'in_progress' | 'review' | 'completed';
  dependencies: string[];
}

// ============================================
// 2. Collaboration Hub
// ============================================

class CollaborationHub {
  private agents: Map<string, CollaborativeAgent> = new Map();
  private messages: Message[] = [];
  private sharedContext: SharedContext;
  private messageHandlers: Map<string, (msg: Message) => void> = new Map();

  constructor() {
    this.sharedContext = {
      projectInfo: {},
      testPlan: [],
      completedTasks: [],
      sharedKnowledge: new Map(),
    };
  }

  // Register an agent
  registerAgent(agent: CollaborativeAgent): void {
    this.agents.set(agent.name, agent);
    agent.setHub(this);
    console.log(`🤝 Agent joined collaboration: ${agent.name}`);
  }

  // Send message
  sendMessage(message: Omit<Message, 'id' | 'timestamp'>): void {
    const fullMessage: Message = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };

    this.messages.push(fullMessage);

    // Deliver message
    if (message.to === 'broadcast') {
      this.agents.forEach((agent, name) => {
        if (name !== message.from) {
          agent.receiveMessage(fullMessage);
        }
      });
    } else {
      const recipient = this.agents.get(message.to);
      if (recipient) {
        recipient.receiveMessage(fullMessage);
      }
    }

    console.log(`📨 Message: ${message.from} -> ${message.to}: ${message.type}`);
  }

  // Update shared context
  updateContext(key: string, value: any): void {
    this.sharedContext.sharedKnowledge.set(key, value);

    // Notify all agents
    this.sendMessage({
      from: 'hub',
      to: 'broadcast',
      type: 'info',
      content: { contextUpdate: { key, value } },
    });
  }

  // Get shared context
  getContext(): SharedContext {
    return this.sharedContext;
  }

  // Add to test plan
  addTestPlanItem(item: TestPlanItem): void {
    this.sharedContext.testPlan.push(item);
    console.log(`📋 Added to test plan: ${item.description}`);
  }

  // Assign task
  assignTask(taskId: string, agentName: string): void {
    const item = this.sharedContext.testPlan.find(i => i.id === taskId);
    if (item) {
      item.assignedTo = agentName;
      item.status = 'in_progress';

      this.sendMessage({
        from: 'hub',
        to: agentName,
        type: 'request',
        content: { task: item },
      });
    }
  }

  // Mark task complete
  completeTask(taskId: string, result: any): void {
    const item = this.sharedContext.testPlan.find(i => i.id === taskId);
    if (item) {
      item.status = 'completed';
      this.sharedContext.completedTasks.push(taskId);

      // Store result in shared knowledge
      this.updateContext(`task_result_${taskId}`, result);
    }
  }

  // Get collaboration summary
  getSummary(): string {
    const total = this.sharedContext.testPlan.length;
    const completed = this.sharedContext.completedTasks.length;
    const inProgress = this.sharedContext.testPlan.filter(
      i => i.status === 'in_progress'
    ).length;

    return `
Collaboration Summary:
- Agents: ${this.agents.size}
- Messages: ${this.messages.length}
- Tasks: ${completed}/${total} completed, ${inProgress} in progress
    `.trim();
  }
}

// ============================================
// 3. Collaborative Agent
// ============================================

class CollaborativeAgent {
  name: string;
  role: string;
  private hub: CollaborationHub | null = null;
  private inbox: Message[] = [];

  constructor(name: string, role: string) {
    this.name = name;
    this.role = role;
  }

  // Set collaboration hub
  setHub(hub: CollaborationHub): void {
    this.hub = hub;
  }

  // Receive message
  receiveMessage(message: Message): void {
    this.inbox.push(message);
    console.log(`📬 ${this.name} received: ${message.type} from ${message.from}`);
  }

  // Send message to another agent
  sendTo(to: string, type: Message['type'], content: any): void {
    if (this.hub) {
      this.hub.sendMessage({
        from: this.name,
        to,
        type,
        content,
      });
    }
  }

  // Broadcast to all agents
  broadcast(type: Message['type'], content: any): void {
    if (this.hub) {
      this.hub.sendMessage({
        from: this.name,
        to: 'broadcast',
        type,
        content,
      });
    }
  }

  // Request help from another agent
  requestHelp(agentName: string, task: string): void {
    this.sendTo(agentName, 'request', {
      helpNeeded: true,
      task,
      from: this.name,
    });
  }

  // Provide feedback
  provideFeedback(agentName: string, feedback: string): void {
    this.sendTo(agentName, 'feedback', {
      feedback,
      from: this.name,
    });
  }

  // Share knowledge
  shareKnowledge(key: string, value: any): void {
    if (this.hub) {
      this.hub.updateContext(key, value);
    }
  }

  // Get shared knowledge
  getSharedKnowledge(key: string): any {
    return this.hub?.getContext().sharedKnowledge.get(key);
  }

  // Process inbox
  processInbox(): Message[] {
    const messages = [...this.inbox];
    this.inbox = [];
    return messages;
  }
}

// ============================================
// 4. Example Usage
// ============================================

function exampleCollaboration() {
  const hub = new CollaborationHub();

  // Create agents
  const architect = new CollaborativeAgent('architect-1', 'TestArchitect');
  const writer = new CollaborativeAgent('writer-1', 'TestWriter');
  const reviewer = new CollaborativeAgent('reviewer-1', 'TestReviewer');

  // Register with hub
  hub.registerAgent(architect);
  hub.registerAgent(writer);
  hub.registerAgent(reviewer);

  // Architect creates test plan
  hub.addTestPlanItem({
    id: 'test-1',
    description: 'Login with valid credentials',
    status: 'pending',
    dependencies: [],
  });

  hub.addTestPlanItem({
    id: 'test-2',
    description: 'Login with invalid credentials',
    status: 'pending',
    dependencies: [],
  });

  // Architect assigns tasks
  hub.assignTask('test-1', 'writer-1');

  // Writer shares progress
  writer.broadcast('info', { progress: 'Started implementing test-1' });

  // Writer requests help
  writer.requestHelp('architect-1', 'Need clarification on error messages');

  // Architect responds
  architect.sendTo('writer-1', 'response', {
    clarification: 'Error should be "Invalid credentials"',
  });

  // Writer completes task
  hub.completeTask('test-1', { testCode: '// test code here' });

  // Reviewer provides feedback
  reviewer.provideFeedback('writer-1', 'Add more assertions for edge cases');

  console.log('\n' + hub.getSummary());
}

/**
 * EXERCISE:
 * 1. Add voting mechanism for decisions
 * 2. Implement conflict resolution
 * 3. Create collaboration patterns (pair, mob)
 * 4. Add collaboration metrics
 * 5. Implement async collaboration
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do agents coordinate without conflicts?
 * A1: Use a central hub for task assignment, implement
 *     locking for shared resources, and establish clear
 *     ownership rules for tasks.
 *
 * Q2: How do you handle disagreements between agents?
 * A2: Implement voting, use a hierarchy (senior agent
 *     decides), or escalate to human review for
 *     critical decisions.
 */

/**
 * LEARNING:
 * - Collaboration multiplies agent capabilities
 * - Shared context enables coordination
 * - Message passing enables communication
 * - Clear protocols prevent conflicts
 *
 * ONE LINER:
 * "Collaboration: Together, agents achieve more."
 */

export { CollaborationHub, CollaborativeAgent };
