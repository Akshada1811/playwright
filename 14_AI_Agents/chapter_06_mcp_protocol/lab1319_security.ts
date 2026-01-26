/**
 * Lab 1319: MCP Security for Test Automation
 *
 * CONCEPT:
 * Security in MCP ensures that AI agents can only perform
 * authorized actions. For test automation, this means controlling
 * which tests can run, what data can be accessed, and auditing
 * all operations.
 *
 * BULLET POINTS:
 * - Authentication: Verify client identity
 * - Authorization: Control tool/resource access
 * - Input validation: Prevent injection attacks
 * - Rate limiting: Prevent abuse
 * - Audit logging: Track all operations
 *
 * EXAMPLES:
 * - Token-based authentication
 * - Role-based access control
 * - Secure tool execution
 */

// ============================================
// 1. Security Types
// ============================================

interface SecurityContext {
  clientId: string;
  roles: string[];
  permissions: Permission[];
  token?: string;
  expiresAt?: Date;
}

interface Permission {
  resource: string;
  actions: ('read' | 'write' | 'execute' | 'delete')[];
}

interface AuthenticationResult {
  success: boolean;
  context?: SecurityContext;
  error?: string;
}

interface AuthorizationResult {
  allowed: boolean;
  reason?: string;
}

interface AuditEntry {
  timestamp: Date;
  clientId: string;
  action: string;
  resource: string;
  result: 'success' | 'denied' | 'error';
  details?: Record<string, any>;
}

// ============================================
// 2. Authentication Provider
// ============================================

interface AuthenticationProvider {
  authenticate(credentials: any): Promise<AuthenticationResult>;
  validateToken(token: string): Promise<SecurityContext | null>;
}

class TokenAuthenticationProvider implements AuthenticationProvider {
  private tokens: Map<string, SecurityContext> = new Map();
  private apiKeys: Map<string, { clientId: string; roles: string[] }> = new Map();

  constructor() {
    // Register some test API keys
    this.apiKeys.set('test-api-key-admin', {
      clientId: 'admin-client',
      roles: ['admin', 'tester'],
    });
    this.apiKeys.set('test-api-key-readonly', {
      clientId: 'readonly-client',
      roles: ['viewer'],
    });
  }

  async authenticate(credentials: { apiKey: string }): Promise<AuthenticationResult> {
    const keyInfo = this.apiKeys.get(credentials.apiKey);

    if (!keyInfo) {
      return { success: false, error: 'Invalid API key' };
    }

    // Generate token
    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    const context: SecurityContext = {
      clientId: keyInfo.clientId,
      roles: keyInfo.roles,
      permissions: this.getPermissionsForRoles(keyInfo.roles),
      token,
      expiresAt,
    };

    this.tokens.set(token, context);

    return { success: true, context };
  }

  async validateToken(token: string): Promise<SecurityContext | null> {
    const context = this.tokens.get(token);

    if (!context) {
      return null;
    }

    if (context.expiresAt && context.expiresAt < new Date()) {
      this.tokens.delete(token);
      return null;
    }

    return context;
  }

  private generateToken(): string {
    return `mcp_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  }

  private getPermissionsForRoles(roles: string[]): Permission[] {
    const permissions: Permission[] = [];

    if (roles.includes('admin')) {
      permissions.push(
        { resource: 'tools/*', actions: ['execute'] },
        { resource: 'resources/*', actions: ['read', 'write', 'delete'] }
      );
    }

    if (roles.includes('tester')) {
      permissions.push(
        { resource: 'tools/run_test', actions: ['execute'] },
        { resource: 'tools/get_results', actions: ['execute'] },
        { resource: 'resources/test://*', actions: ['read'] }
      );
    }

    if (roles.includes('viewer')) {
      permissions.push(
        { resource: 'resources/test://results/*', actions: ['read'] }
      );
    }

    return permissions;
  }
}

// ============================================
// 3. Authorization Manager
// ============================================

class AuthorizationManager {
  checkPermission(
    context: SecurityContext,
    resource: string,
    action: 'read' | 'write' | 'execute' | 'delete'
  ): AuthorizationResult {
    for (const permission of context.permissions) {
      if (this.matchesResource(permission.resource, resource)) {
        if (permission.actions.includes(action)) {
          return { allowed: true };
        }
      }
    }

    return {
      allowed: false,
      reason: `No permission for ${action} on ${resource}`,
    };
  }

  private matchesResource(pattern: string, resource: string): boolean {
    // Simple wildcard matching
    if (pattern === '*' || pattern === resource) {
      return true;
    }

    if (pattern.endsWith('/*')) {
      const prefix = pattern.slice(0, -1);
      return resource.startsWith(prefix);
    }

    // Convert pattern to regex
    const regexPattern = pattern
      .replace(/\*/g, '.*')
      .replace(/\//g, '\\/');

    return new RegExp(`^${regexPattern}$`).test(resource);
  }
}

// ============================================
// 4. Input Validator
// ============================================

class InputValidator {
  // Validate tool arguments
  validateToolArgs(toolName: string, args: Record<string, any>): ValidationResult {
    const errors: string[] = [];

    // Check for path traversal
    for (const [key, value] of Object.entries(args)) {
      if (typeof value === 'string') {
        if (this.containsPathTraversal(value)) {
          errors.push(`Path traversal detected in ${key}`);
        }

        if (this.containsCommandInjection(value)) {
          errors.push(`Potential command injection in ${key}`);
        }
      }
    }

    // Tool-specific validation
    if (toolName === 'run_test') {
      const testFile = args.testFile as string;
      if (testFile && !testFile.endsWith('.spec.ts') && !testFile.endsWith('.test.ts')) {
        errors.push('Test file must end with .spec.ts or .test.ts');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Validate resource URI
  validateResourceUri(uri: string): ValidationResult {
    const errors: string[] = [];

    // Check for valid URI format
    if (!uri.includes('://')) {
      errors.push('Invalid URI format');
    }

    // Check for path traversal
    if (this.containsPathTraversal(uri)) {
      errors.push('Path traversal detected in URI');
    }

    // Check allowed schemes
    const scheme = uri.split('://')[0];
    const allowedSchemes = ['test', 'file', 'config'];
    if (!allowedSchemes.includes(scheme)) {
      errors.push(`Scheme not allowed: ${scheme}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  private containsPathTraversal(value: string): boolean {
    return value.includes('..') || value.includes('~');
  }

  private containsCommandInjection(value: string): boolean {
    const dangerousPatterns = [';', '|', '&', '$', '`', '$(', '${'];
    return dangerousPatterns.some(p => value.includes(p));
  }
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// ============================================
// 5. Rate Limiter
// ============================================

class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private limits: { windowMs: number; maxRequests: number };

  constructor(windowMs: number = 60000, maxRequests: number = 100) {
    this.limits = { windowMs, maxRequests };
  }

  checkLimit(clientId: string): { allowed: boolean; remaining: number; resetAt: Date } {
    const now = Date.now();
    const windowStart = now - this.limits.windowMs;

    // Get requests in current window
    let requests = this.requests.get(clientId) || [];
    requests = requests.filter(t => t > windowStart);

    const allowed = requests.length < this.limits.maxRequests;
    const remaining = Math.max(0, this.limits.maxRequests - requests.length);
    const resetAt = new Date(now + this.limits.windowMs);

    if (allowed) {
      requests.push(now);
      this.requests.set(clientId, requests);
    }

    return { allowed, remaining, resetAt };
  }

  reset(clientId: string): void {
    this.requests.delete(clientId);
  }
}

// ============================================
// 6. Audit Logger
// ============================================

class AuditLogger {
  private entries: AuditEntry[] = [];
  private maxEntries = 10000;

  log(entry: Omit<AuditEntry, 'timestamp'>): void {
    const fullEntry: AuditEntry = {
      ...entry,
      timestamp: new Date(),
    };

    this.entries.push(fullEntry);

    // Trim old entries
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries);
    }

    // Console output for demo
    const status = entry.result === 'success' ? '✅' : entry.result === 'denied' ? '🚫' : '❌';
    console.log(`   ${status} [${entry.clientId}] ${entry.action} on ${entry.resource}`);
  }

  query(filter: {
    clientId?: string;
    action?: string;
    result?: 'success' | 'denied' | 'error';
    since?: Date;
  }): AuditEntry[] {
    return this.entries.filter(entry => {
      if (filter.clientId && entry.clientId !== filter.clientId) return false;
      if (filter.action && entry.action !== filter.action) return false;
      if (filter.result && entry.result !== filter.result) return false;
      if (filter.since && entry.timestamp < filter.since) return false;
      return true;
    });
  }

  getStats(): { total: number; byResult: Record<string, number>; byClient: Record<string, number> } {
    const byResult: Record<string, number> = {};
    const byClient: Record<string, number> = {};

    for (const entry of this.entries) {
      byResult[entry.result] = (byResult[entry.result] || 0) + 1;
      byClient[entry.clientId] = (byClient[entry.clientId] || 0) + 1;
    }

    return { total: this.entries.length, byResult, byClient };
  }
}

// ============================================
// 7. Security Manager
// ============================================

class MCPSecurityManager {
  private authProvider: AuthenticationProvider;
  private authzManager: AuthorizationManager;
  private validator: InputValidator;
  private rateLimiter: RateLimiter;
  private auditLogger: AuditLogger;

  constructor() {
    this.authProvider = new TokenAuthenticationProvider();
    this.authzManager = new AuthorizationManager();
    this.validator = new InputValidator();
    this.rateLimiter = new RateLimiter();
    this.auditLogger = new AuditLogger();
  }

  async authenticate(credentials: any): Promise<AuthenticationResult> {
    const result = await this.authProvider.authenticate(credentials);

    this.auditLogger.log({
      clientId: result.context?.clientId || 'unknown',
      action: 'authenticate',
      resource: 'auth',
      result: result.success ? 'success' : 'denied',
    });

    return result;
  }

  async authorizeToolCall(
    token: string,
    toolName: string,
    args: Record<string, any>
  ): Promise<{ allowed: boolean; error?: string }> {
    // Validate token
    const context = await this.authProvider.validateToken(token);
    if (!context) {
      return { allowed: false, error: 'Invalid or expired token' };
    }

    // Check rate limit
    const rateCheck = this.rateLimiter.checkLimit(context.clientId);
    if (!rateCheck.allowed) {
      this.auditLogger.log({
        clientId: context.clientId,
        action: 'tool_call',
        resource: `tools/${toolName}`,
        result: 'denied',
        details: { reason: 'rate_limit' },
      });
      return { allowed: false, error: 'Rate limit exceeded' };
    }

    // Validate input
    const validation = this.validator.validateToolArgs(toolName, args);
    if (!validation.valid) {
      this.auditLogger.log({
        clientId: context.clientId,
        action: 'tool_call',
        resource: `tools/${toolName}`,
        result: 'denied',
        details: { reason: 'validation', errors: validation.errors },
      });
      return { allowed: false, error: validation.errors.join(', ') };
    }

    // Check authorization
    const authz = this.authzManager.checkPermission(context, `tools/${toolName}`, 'execute');
    if (!authz.allowed) {
      this.auditLogger.log({
        clientId: context.clientId,
        action: 'tool_call',
        resource: `tools/${toolName}`,
        result: 'denied',
        details: { reason: authz.reason },
      });
      return { allowed: false, error: authz.reason };
    }

    this.auditLogger.log({
      clientId: context.clientId,
      action: 'tool_call',
      resource: `tools/${toolName}`,
      result: 'success',
    });

    return { allowed: true };
  }

  getAuditStats(): ReturnType<AuditLogger['getStats']> {
    return this.auditLogger.getStats();
  }
}

// ============================================
// 8. Example Usage
// ============================================

async function exampleMCPSecurity() {
  console.log('='.repeat(50));
  console.log('🔒 MCP SECURITY');
  console.log('='.repeat(50));

  const security = new MCPSecurityManager();

  // 1. Authentication
  console.log('\n1️⃣ Authentication:');
  const authResult = await security.authenticate({ apiKey: 'test-api-key-admin' });
  console.log(`   Success: ${authResult.success}`);
  console.log(`   Client: ${authResult.context?.clientId}`);
  console.log(`   Roles: ${authResult.context?.roles.join(', ')}`);

  const token = authResult.context?.token || '';

  // 2. Authorized tool call
  console.log('\n2️⃣ Authorized Tool Call:');
  const authzResult = await security.authorizeToolCall(token, 'run_test', {
    testFile: 'tests/login.spec.ts',
  });
  console.log(`   Allowed: ${authzResult.allowed}`);

  // 3. Unauthorized tool call (readonly user)
  console.log('\n3️⃣ Unauthorized Tool Call:');
  const readonlyAuth = await security.authenticate({ apiKey: 'test-api-key-readonly' });
  const readonlyToken = readonlyAuth.context?.token || '';

  const deniedResult = await security.authorizeToolCall(readonlyToken, 'run_test', {
    testFile: 'tests/login.spec.ts',
  });
  console.log(`   Allowed: ${deniedResult.allowed}`);
  console.log(`   Error: ${deniedResult.error}`);

  // 4. Invalid input
  console.log('\n4️⃣ Invalid Input:');
  const invalidResult = await security.authorizeToolCall(token, 'run_test', {
    testFile: '../../../etc/passwd',
  });
  console.log(`   Allowed: ${invalidResult.allowed}`);
  console.log(`   Error: ${invalidResult.error}`);

  // 5. Audit stats
  console.log('\n5️⃣ Audit Stats:');
  const stats = security.getAuditStats();
  console.log(`   Total entries: ${stats.total}`);
  console.log(`   By result: ${JSON.stringify(stats.byResult)}`);
}

/**
 * EXERCISE:
 * 1. Implement OAuth2 authentication
 * 2. Add IP-based access control
 * 3. Create security policies
 * 4. Implement encryption for sensitive data
 * 5. Add anomaly detection
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle token refresh?
 * A1: Implement refresh tokens with longer expiry,
 *     validate refresh tokens separately, and
 *     issue new access tokens on refresh.
 *
 * Q2: How do you prevent privilege escalation?
 * A2: Validate all permission checks server-side,
 *     use principle of least privilege, audit
 *     all permission changes, and implement
 *     separation of duties.
 */

/**
 * LEARNING:
 * - Authentication verifies identity
 * - Authorization controls access
 * - Input validation prevents attacks
 * - Audit logging enables forensics
 *
 * ONE LINER:
 * "MCP security: Protecting test automation from misuse."
 */

export { MCPSecurityManager, TokenAuthenticationProvider, AuthorizationManager };
