/**
 * Lab 1251: Service Discovery Testing
 *
 * CONCEPT:
 * Service discovery enables services to find each other dynamically.
 * Testing service discovery ensures services register correctly,
 * are discoverable, and handle failures gracefully.
 *
 * BULLET POINTS:
 * - Service registration testing
 * - Service lookup testing
 * - Health check integration
 * - Load balancing verification
 * - Failover testing
 *
 * EXAMPLES:
 * - Consul service discovery
 * - Kubernetes service discovery
 * - DNS-based discovery
 */

// ============================================
// 1. Service Registry Interface
// ============================================

interface ServiceInstance {
  id: string;
  name: string;
  host: string;
  port: number;
  metadata?: Record<string, string>;
  healthStatus: 'healthy' | 'unhealthy' | 'unknown';
  lastHeartbeat: Date;
}

interface ServiceRegistry {
  register(instance: ServiceInstance): Promise<void>;
  deregister(instanceId: string): Promise<void>;
  discover(serviceName: string): Promise<ServiceInstance[]>;
  heartbeat(instanceId: string): Promise<void>;
}

// ============================================
// 2. Mock Service Registry
// ============================================

class MockServiceRegistry implements ServiceRegistry {
  private instances: Map<string, ServiceInstance> = new Map();
  private healthCheckInterval: number = 10000; // 10 seconds

  // Register service instance
  async register(instance: ServiceInstance): Promise<void> {
    console.log(`📝 Registering: ${instance.name} (${instance.id})`);
    console.log(`   Address: ${instance.host}:${instance.port}`);

    this.instances.set(instance.id, {
      ...instance,
      lastHeartbeat: new Date(),
    });

    console.log('   ✅ Registered');
  }

  // Deregister service instance
  async deregister(instanceId: string): Promise<void> {
    console.log(`🗑️ Deregistering: ${instanceId}`);
    this.instances.delete(instanceId);
    console.log('   ✅ Deregistered');
  }

  // Discover service instances
  async discover(serviceName: string): Promise<ServiceInstance[]> {
    const instances = Array.from(this.instances.values())
      .filter(i => i.name === serviceName && i.healthStatus === 'healthy');

    console.log(`🔍 Discovering ${serviceName}: found ${instances.length} instances`);
    return instances;
  }

  // Send heartbeat
  async heartbeat(instanceId: string): Promise<void> {
    const instance = this.instances.get(instanceId);
    if (instance) {
      instance.lastHeartbeat = new Date();
      instance.healthStatus = 'healthy';
    }
  }

  // Check for stale instances
  checkHealth(): void {
    const now = Date.now();

    for (const [id, instance] of this.instances) {
      const timeSinceHeartbeat = now - instance.lastHeartbeat.getTime();

      if (timeSinceHeartbeat > this.healthCheckInterval * 3) {
        instance.healthStatus = 'unhealthy';
        console.log(`⚠️ Instance ${id} marked unhealthy (no heartbeat)`);
      }
    }
  }

  // Get all instances (for testing)
  getAllInstances(): ServiceInstance[] {
    return Array.from(this.instances.values());
  }
}

// ============================================
// 3. Service Discovery Test Helper
// ============================================

class ServiceDiscoveryTestHelper {
  private registry: ServiceRegistry;

  constructor(registry: ServiceRegistry) {
    this.registry = registry;
  }

  // Test service registration
  async testRegistration(instance: ServiceInstance): Promise<boolean> {
    console.log('\n🧪 Testing service registration...');

    await this.registry.register(instance);
    const discovered = await this.registry.discover(instance.name);

    const found = discovered.some(i => i.id === instance.id);
    console.log(`   ${found ? '✅' : '❌'} Registration: ${found ? 'PASS' : 'FAIL'}`);

    return found;
  }

  // Test service deregistration
  async testDeregistration(instanceId: string, serviceName: string): Promise<boolean> {
    console.log('\n🧪 Testing service deregistration...');

    await this.registry.deregister(instanceId);
    const discovered = await this.registry.discover(serviceName);

    const notFound = !discovered.some(i => i.id === instanceId);
    console.log(`   ${notFound ? '✅' : '❌'} Deregistration: ${notFound ? 'PASS' : 'FAIL'}`);

    return notFound;
  }

  // Test load balancing
  async testLoadBalancing(serviceName: string, requestCount: number): Promise<{
    distribution: Record<string, number>;
    balanced: boolean;
  }> {
    console.log(`\n🧪 Testing load balancing (${requestCount} requests)...`);

    const distribution: Record<string, number> = {};

    for (let i = 0; i < requestCount; i++) {
      const instances = await this.registry.discover(serviceName);
      if (instances.length === 0) continue;

      // Simple round-robin simulation
      const selected = instances[i % instances.length];
      distribution[selected.id] = (distribution[selected.id] || 0) + 1;
    }

    // Check if distribution is roughly balanced
    const counts = Object.values(distribution);
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    const balanced = counts.every(c => Math.abs(c - avg) / avg < 0.2); // Within 20%

    console.log(`   Distribution: ${JSON.stringify(distribution)}`);
    console.log(`   ${balanced ? '✅' : '⚠️'} Balanced: ${balanced ? 'YES' : 'NO'}`);

    return { distribution, balanced };
  }

  // Test failover
  async testFailover(serviceName: string, failInstanceId: string): Promise<boolean> {
    console.log('\n🧪 Testing failover...');

    // Get initial instances
    const before = await this.registry.discover(serviceName);
    console.log(`   Before: ${before.length} healthy instances`);

    // Simulate failure
    await this.registry.deregister(failInstanceId);

    // Verify remaining instances are discoverable
    const after = await this.registry.discover(serviceName);
    console.log(`   After: ${after.length} healthy instances`);

    const failoverWorked = after.length === before.length - 1;
    console.log(`   ${failoverWorked ? '✅' : '❌'} Failover: ${failoverWorked ? 'PASS' : 'FAIL'}`);

    return failoverWorked;
  }
}

// ============================================
// 4. Example Usage
// ============================================

async function exampleServiceDiscoveryTesting(): Promise<void> {
  console.log('='.repeat(50));
  console.log('🔍 SERVICE DISCOVERY TESTING');
  console.log('='.repeat(50));

  const registry = new MockServiceRegistry();
  const tester = new ServiceDiscoveryTestHelper(registry);

  // Register multiple instances
  console.log('\n1️⃣ Registering Service Instances:\n');

  const instances: ServiceInstance[] = [
    { id: 'user-1', name: 'user-service', host: '10.0.0.1', port: 3000, healthStatus: 'healthy', lastHeartbeat: new Date() },
    { id: 'user-2', name: 'user-service', host: '10.0.0.2', port: 3000, healthStatus: 'healthy', lastHeartbeat: new Date() },
    { id: 'user-3', name: 'user-service', host: '10.0.0.3', port: 3000, healthStatus: 'healthy', lastHeartbeat: new Date() },
  ];

  for (const instance of instances) {
    await registry.register(instance);
  }

  // Test discovery
  console.log('\n2️⃣ Testing Discovery:\n');
  const discovered = await registry.discover('user-service');
  console.log(`   Found ${discovered.length} instances`);

  // Test load balancing
  await tester.testLoadBalancing('user-service', 30);

  // Test failover
  await tester.testFailover('user-service', 'user-2');
}

// Run example
exampleServiceDiscoveryTesting();

/**
 * EXERCISE:
 * 1. Test service registration
 * 2. Test service discovery
 * 3. Test health check integration
 * 4. Test load balancing
 * 5. Test failover scenarios
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test service discovery in Kubernetes?
 * A1: Use kubectl to verify Service and Endpoints objects,
 *     test DNS resolution, verify pod discovery.
 *
 * Q2: How do you test health check integration?
 * A2: Register service, stop health endpoint, verify service
 *     is marked unhealthy and removed from discovery.
 */

/**
 * LEARNING:
 * - Test registration and deregistration
 * - Verify health check integration
 * - Test load balancing distribution
 * - Test failover when instances fail
 *
 * ONE LINER:
 * "Service discovery testing: Find it, test it, trust it."
 */

export { MockServiceRegistry, ServiceDiscoveryTestHelper };
