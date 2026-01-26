/**
 * Lab 1264: Local Serverless Development
 *
 * CONCEPT:
 * Local development for serverless allows testing functions
 * without deploying to cloud. Tools like SAM CLI, Serverless
 * Framework, and LocalStack emulate cloud services locally.
 *
 * BULLET POINTS:
 * - AWS SAM CLI for local Lambda
 * - Serverless Framework offline mode
 * - LocalStack for AWS services
 * - Docker-based emulation
 * - Hot reload development
 *
 * EXAMPLES:
 * - Local API Gateway + Lambda
 * - Local DynamoDB testing
 * - Local S3 event triggers
 */

// ============================================
// 1. Local Development Environment
// ============================================

interface LocalServiceConfig {
  name: string;
  port: number;
  endpoint: string;
  status: 'running' | 'stopped' | 'error';
}

interface LocalEnvironment {
  services: LocalServiceConfig[];
  region: string;
  profile: string;
}

// ============================================
// 2. Local Development Manager
// ============================================

class LocalDevManager {
  private services: Map<string, LocalServiceConfig> = new Map();
  private environment: LocalEnvironment;

  constructor(region: string = 'us-east-1') {
    this.environment = {
      services: [],
      region,
      profile: 'local',
    };
  }

  // Register local service
  registerService(name: string, port: number): void {
    const config: LocalServiceConfig = {
      name,
      port,
      endpoint: `http://localhost:${port}`,
      status: 'stopped',
    };
    this.services.set(name, config);
    this.environment.services.push(config);
    console.log(`📦 Registered: ${name} on port ${port}`);
  }

  // Start service (mock)
  async startService(name: string): Promise<boolean> {
    const service = this.services.get(name);
    if (!service) {
      console.log(`❌ Service not found: ${name}`);
      return false;
    }

    console.log(`🚀 Starting ${name}...`);
    await new Promise(resolve => setTimeout(resolve, 500));
    service.status = 'running';
    console.log(`✅ ${name} running at ${service.endpoint}`);
    return true;
  }

  // Stop service (mock)
  async stopService(name: string): Promise<boolean> {
    const service = this.services.get(name);
    if (!service) return false;

    console.log(`🛑 Stopping ${name}...`);
    await new Promise(resolve => setTimeout(resolve, 200));
    service.status = 'stopped';
    return true;
  }

  // Start all services
  async startAll(): Promise<void> {
    console.log('\n🚀 Starting all local services...\n');
    for (const [name] of this.services) {
      await this.startService(name);
    }
  }

  // Stop all services
  async stopAll(): Promise<void> {
    console.log('\n🛑 Stopping all local services...\n');
    for (const [name] of this.services) {
      await this.stopService(name);
    }
  }

  // Get service status
  getStatus(): { name: string; status: string; endpoint: string }[] {
    return Array.from(this.services.values()).map(s => ({
      name: s.name,
      status: s.status,
      endpoint: s.endpoint,
    }));
  }

  // Get environment config
  getEnvironmentConfig(): Record<string, string> {
    const config: Record<string, string> = {
      AWS_REGION: this.environment.region,
      AWS_PROFILE: this.environment.profile,
    };

    for (const service of this.services.values()) {
      const envKey = `${service.name.toUpperCase().replace(/-/g, '_')}_ENDPOINT`;
      config[envKey] = service.endpoint;
    }

    return config;
  }
}

// ============================================
// 3. Local Development Tools
// ============================================

const LOCAL_DEV_TOOLS = {
  'AWS SAM CLI': {
    command: 'sam local start-api',
    description: 'Run API Gateway + Lambda locally',
    features: ['Hot reload', 'Docker-based', 'Event generation'],
  },
  'Serverless Offline': {
    command: 'serverless offline',
    description: 'Emulate API Gateway and Lambda',
    features: ['Plugin ecosystem', 'WebSocket support', 'Custom authorizers'],
  },
  'LocalStack': {
    command: 'localstack start',
    description: 'Full AWS cloud emulation',
    features: ['70+ AWS services', 'Docker Compose', 'Pro features'],
  },
};

// ============================================
// 4. Example Usage
// ============================================

async function exampleLocalDevelopment(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🏠 LOCAL SERVERLESS DEVELOPMENT');
  console.log('='.repeat(50));

  const manager = new LocalDevManager();

  // Register services
  console.log('\n1️⃣ Registering Services:\n');
  manager.registerService('api-gateway', 3000);
  manager.registerService('dynamodb-local', 8000);
  manager.registerService('s3-local', 4566);

  // Start services
  await manager.startAll();

  // Show status
  console.log('\n2️⃣ Service Status:\n');
  manager.getStatus().forEach(s => {
    const icon = s.status === 'running' ? '🟢' : '🔴';
    console.log(`   ${icon} ${s.name}: ${s.status} (${s.endpoint})`);
  });

  // Environment config
  console.log('\n3️⃣ Environment Config:\n');
  const config = manager.getEnvironmentConfig();
  Object.entries(config).slice(0, 4).forEach(([key, value]) => {
    console.log(`   ${key}=${value}`);
  });

  // Tools
  console.log('\n4️⃣ Local Dev Tools:\n');
  Object.entries(LOCAL_DEV_TOOLS).forEach(([name, tool]) => {
    console.log(`   📦 ${name}: ${tool.command}`);
  });
}

// Run example
exampleLocalDevelopment();

/**
 * EXERCISE:
 * 1. Set up SAM CLI for local development
 * 2. Configure LocalStack with Docker
 * 3. Test Lambda with local DynamoDB
 * 4. Implement hot reload workflow
 * 5. Create local test environment
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test Lambda with local DynamoDB?
 * A1: Run DynamoDB Local (Docker), set endpoint override in SDK,
 *     create tables, run Lambda handler with mock events.
 *
 * Q2: How do you debug Lambda locally?
 * A2: Use SAM CLI with --debug flag, attach VS Code debugger,
 *     set breakpoints, inspect variables and call stack.
 */

/**
 * LEARNING:
 * - Local development speeds up iteration
 * - Use Docker for consistent environments
 * - Mock AWS services with LocalStack
 * - Test with realistic event payloads
 *
 * ONE LINER:
 * "Local serverless: Cloud power, local speed."
 */

export { LocalDevManager, LOCAL_DEV_TOOLS };
