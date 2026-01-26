/**
 * Lab 1108: WebSocket Message Validation
 *
 * CONCEPT:
 * WebSocket messages need validation for structure, types, and content.
 * Learn to validate incoming and outgoing messages, handle malformed data,
 * and ensure message integrity in real-time applications.
 *
 * BULLET POINTS:
 * - Message schema validation
 * - Type checking
 * - Content validation
 * - Error handling
 * - Validation middleware
 *
 * EXAMPLES:
 * - Schema validators
 * - Type guards
 * - Validation rules
 */

// ============================================
// 1. Message Types and Schemas
// ============================================

interface WebSocketMessage {
  type: string;
  payload: unknown;
  timestamp: number;
  id?: string;
}

interface ChatMessage extends WebSocketMessage {
  type: 'chat';
  payload: {
    userId: string;
    message: string;
    roomId: string;
  };
}

interface PresenceMessage extends WebSocketMessage {
  type: 'presence';
  payload: {
    userId: string;
    status: 'online' | 'offline' | 'away';
  };
}

interface NotificationMessage extends WebSocketMessage {
  type: 'notification';
  payload: {
    title: string;
    body: string;
    priority: 'low' | 'medium' | 'high';
  };
}

type KnownMessage = ChatMessage | PresenceMessage | NotificationMessage;

// ============================================
// 2. Message Validator
// ============================================

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

class WebSocketMessageValidator {
  private schemas: Map<string, (payload: unknown) => ValidationResult> = new Map();

  constructor() {
    this.registerDefaultSchemas();
  }

  private registerDefaultSchemas(): void {
    // Chat message schema
    this.schemas.set('chat', (payload) => {
      const errors: string[] = [];
      const p = payload as Record<string, unknown>;

      if (!p.userId || typeof p.userId !== 'string') {
        errors.push('userId is required and must be a string');
      }
      if (!p.message || typeof p.message !== 'string') {
        errors.push('message is required and must be a string');
      }
      if (typeof p.message === 'string' && p.message.length > 1000) {
        errors.push('message must be 1000 characters or less');
      }
      if (!p.roomId || typeof p.roomId !== 'string') {
        errors.push('roomId is required and must be a string');
      }

      return { valid: errors.length === 0, errors };
    });

    // Presence message schema
    this.schemas.set('presence', (payload) => {
      const errors: string[] = [];
      const p = payload as Record<string, unknown>;

      if (!p.userId || typeof p.userId !== 'string') {
        errors.push('userId is required and must be a string');
      }
      if (!['online', 'offline', 'away'].includes(p.status as string)) {
        errors.push('status must be online, offline, or away');
      }

      return { valid: errors.length === 0, errors };
    });

    // Notification message schema
    this.schemas.set('notification', (payload) => {
      const errors: string[] = [];
      const p = payload as Record<string, unknown>;

      if (!p.title || typeof p.title !== 'string') {
        errors.push('title is required and must be a string');
      }
      if (!p.body || typeof p.body !== 'string') {
        errors.push('body is required and must be a string');
      }
      if (!['low', 'medium', 'high'].includes(p.priority as string)) {
        errors.push('priority must be low, medium, or high');
      }

      return { valid: errors.length === 0, errors };
    });
  }

  validate(message: unknown): ValidationResult {
    const errors: string[] = [];

    // Check basic structure
    if (!message || typeof message !== 'object') {
      return { valid: false, errors: ['Message must be an object'] };
    }

    const msg = message as WebSocketMessage;

    // Check required fields
    if (!msg.type || typeof msg.type !== 'string') {
      errors.push('type is required and must be a string');
    }

    if (msg.payload === undefined) {
      errors.push('payload is required');
    }

    if (!msg.timestamp || typeof msg.timestamp !== 'number') {
      errors.push('timestamp is required and must be a number');
    }

    // Validate timestamp is reasonable
    if (msg.timestamp) {
      const now = Date.now();
      const fiveMinutes = 5 * 60 * 1000;
      if (msg.timestamp < now - fiveMinutes || msg.timestamp > now + fiveMinutes) {
        errors.push('timestamp must be within 5 minutes of current time');
      }
    }

    // Validate payload against schema
    if (msg.type && this.schemas.has(msg.type)) {
      const schemaResult = this.schemas.get(msg.type)!(msg.payload);
      errors.push(...schemaResult.errors);
    }

    return { valid: errors.length === 0, errors };
  }

  registerSchema(type: string, validator: (payload: unknown) => ValidationResult): void {
    this.schemas.set(type, validator);
  }
}

// ============================================
// 3. Type Guards
// ============================================

function isChatMessage(msg: WebSocketMessage): msg is ChatMessage {
  return msg.type === 'chat' &&
    typeof (msg.payload as ChatMessage['payload']).userId === 'string' &&
    typeof (msg.payload as ChatMessage['payload']).message === 'string';
}

function isPresenceMessage(msg: WebSocketMessage): msg is PresenceMessage {
  return msg.type === 'presence' &&
    typeof (msg.payload as PresenceMessage['payload']).userId === 'string' &&
    ['online', 'offline', 'away'].includes((msg.payload as PresenceMessage['payload']).status);
}

function isNotificationMessage(msg: WebSocketMessage): msg is NotificationMessage {
  return msg.type === 'notification' &&
    typeof (msg.payload as NotificationMessage['payload']).title === 'string';
}

// ============================================
// 4. Validation Middleware
// ============================================

type MessageHandler = (message: KnownMessage) => void;
type ErrorHandler = (errors: string[], rawMessage: unknown) => void;

class ValidationMiddleware {
  private validator: WebSocketMessageValidator;
  private onError: ErrorHandler;

  constructor(onError: ErrorHandler) {
    this.validator = new WebSocketMessageValidator();
    this.onError = onError;
  }

  wrap(handler: MessageHandler): (rawMessage: string) => void {
    return (rawMessage: string) => {
      try {
        const parsed = JSON.parse(rawMessage);
        const result = this.validator.validate(parsed);

        if (!result.valid) {
          this.onError(result.errors, parsed);
          return;
        }

        handler(parsed as KnownMessage);
      } catch (e) {
        this.onError(['Invalid JSON'], rawMessage);
      }
    };
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleMessageValidation(): void {
  console.log('='.repeat(60));
  console.log('✅ WEBSOCKET MESSAGE VALIDATION');
  console.log('='.repeat(60));

  const validator = new WebSocketMessageValidator();

  // 1. Valid chat message
  console.log('\n1️⃣ Valid Chat Message:\n');
  const validChat: ChatMessage = {
    type: 'chat',
    payload: { userId: 'user1', message: 'Hello!', roomId: 'room1' },
    timestamp: Date.now(),
  };
  const chatResult = validator.validate(validChat);
  console.log(`   Valid: ${chatResult.valid}`);

  // 2. Invalid message
  console.log('\n2️⃣ Invalid Message:\n');
  const invalidMsg = { type: 'chat', payload: {}, timestamp: Date.now() };
  const invalidResult = validator.validate(invalidMsg);
  console.log(`   Valid: ${invalidResult.valid}`);
  console.log(`   Errors: ${invalidResult.errors.slice(0, 2).join(', ')}`);

  // 3. Type guards
  console.log('\n3️⃣ Type Guards:\n');
  console.log(`   isChatMessage: ${isChatMessage(validChat)}`);
  console.log(`   isPresenceMessage: ${isPresenceMessage(validChat)}`);

  // 4. Middleware
  console.log('\n4️⃣ Validation Middleware:\n');
  const middleware = new ValidationMiddleware((errors) => {
    console.log(`   Validation errors: ${errors.join(', ')}`);
  });
  const wrappedHandler = middleware.wrap((msg) => {
    console.log(`   Received valid ${msg.type} message`);
  });
  wrappedHandler(JSON.stringify(validChat));

  // 5. Custom schema
  console.log('\n5️⃣ Custom Schema:\n');
  validator.registerSchema('custom', (payload) => {
    const p = payload as { data: string };
    return {
      valid: typeof p.data === 'string',
      errors: typeof p.data !== 'string' ? ['data must be string'] : [],
    };
  });
  console.log('   Custom schema registered');
}

// Run example
exampleMessageValidation();

/**
 * EXERCISE:
 * 1. Create message schemas
 * 2. Implement type guards
 * 3. Build validation middleware
 * 4. Test invalid messages
 * 5. Handle validation errors
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why validate WebSocket messages?
 * A1: Prevent crashes from malformed data, ensure
 *     type safety, and catch protocol violations
 *     early before processing.
 *
 * Q2: How to handle validation failures?
 * A2: Log the error, optionally notify the sender,
 *     and don't process the invalid message.
 *     Consider rate limiting bad actors.
 */

/**
 * LEARNING:
 * - Define clear message schemas
 * - Use type guards for safety
 * - Validate before processing
 * - Handle errors gracefully
 *
 * ONE LINER:
 * "Validate messages to prevent garbage in, garbage out."
 */

export { WebSocketMessageValidator, ValidationMiddleware, isChatMessage };
