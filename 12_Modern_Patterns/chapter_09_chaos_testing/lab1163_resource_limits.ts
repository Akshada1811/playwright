/**
 * Lab 1163: Resource Limits Chaos Testing
 *
 * CONCEPT:
 * Resource limit testing simulates conditions where CPU, memory, disk,
 * or other resources are constrained. This reveals how applications
 * behave under resource pressure.
 *
 * BULLET POINTS:
 * - CPU throttling and stress
 * - Memory pressure and limits
 * - Disk space exhaustion
 * - File descriptor limits
 * - Container resource constraints
 *
 * EXAMPLES:
 * - Browser memory limits
 * - CPU throttling with CDP
 * - Container cgroup limits
 */

import { Page } from '@playwright/test';

// ============================================
// 1. Resource Limit Types
// ============================================

interface ResourceLimit {
  type: 'cpu' | 'memory' | 'disk' | 'network' | 'fileDescriptors';
  limit: number;
  unit: string;
  description: string;
}

const RESOURCE_LIMITS: ResourceLimit[] = [
  { type: 'cpu', limit: 50, unit: '%', description: 'Limit CPU to 50%' },
  { type: 'cpu', limit: 10, unit: '%', description: 'Severe CPU throttling' },
  { type: 'memory', limit: 512, unit: 'MB', description: 'Limit memory to 512MB' },
  { type: 'memory', limit: 128, unit: 'MB', description: 'Severe memory constraint' },
  { type: 'disk', limit: 100, unit: 'MB', description: 'Limit disk space' },
  { type: 'disk', limit: 0, unit: 'MB', description: 'Disk full simulation' },
  { type: 'fileDescriptors', limit: 100, unit: 'count', description: 'Limit open files' },
];

// ============================================
// 2. Resource Chaos Controller
// ============================================

interface ResourceMetrics {
  cpuUsage: number;
  memoryUsed: number;
  memoryTotal: number;
  heapUsed: number;
  heapTotal: number;
}

class ResourceChaosController {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Get current resource metrics
  async getMetrics(): Promise<ResourceMetrics> {
    return await this.page.evaluate(() => {
      const memory = (performance as any).memory;
      return {
        cpuUsage: 0, // Not available in browser
        memoryUsed: memory?.usedJSHeapSize || 0,
        memoryTotal: memory?.totalJSHeapSize || 0,
        heapUsed: memory?.usedJSHeapSize || 0,
        heapTotal: memory?.jsHeapSizeLimit || 0,
      };
    });
  }

  // Throttle CPU using CDP
  async throttleCPU(rate: number): Promise<void> {
    console.log(`🔧 Throttling CPU to ${rate}x slowdown`);

    const client = await this.page.context().newCDPSession(this.page);
    await client.send('Emulation.setCPUThrottlingRate', { rate });
  }

  // Reset CPU throttling
  async resetCPU(): Promise<void> {
    console.log('🔧 Resetting CPU throttling');

    const client = await this.page.context().newCDPSession(this.page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }

  // Simulate memory pressure by allocating arrays
  async simulateMemoryPressure(targetMB: number): Promise<() => void> {
    console.log(`💾 Simulating memory pressure: ${targetMB}MB`);

    const cleanup = await this.page.evaluate((mb) => {
      const arrays: number[][] = [];
      const bytesPerArray = 1024 * 1024; // 1MB per array
      const count = mb;

      for (let i = 0; i < count; i++) {
        arrays.push(new Array(bytesPerArray / 8).fill(0));
      }

      // Store reference to prevent GC
      (window as any).__memoryPressure = arrays;

      return () => {
        delete (window as any).__memoryPressure;
      };
    }, targetMB);

    return cleanup;
  }

  // Clear memory pressure
  async clearMemoryPressure(): Promise<void> {
    console.log('💾 Clearing memory pressure');

    await this.page.evaluate(() => {
      delete (window as any).__memoryPressure;
    });
  }

  // Simulate slow storage
  async simulateSlowStorage(delayMs: number): Promise<void> {
    console.log(`💿 Simulating slow storage: ${delayMs}ms delay`);

    await this.page.evaluate((delay) => {
      const originalSetItem = localStorage.setItem.bind(localStorage);
      const originalGetItem = localStorage.getItem.bind(localStorage);

      localStorage.setItem = (key: string, value: string) => {
        return new Promise<void>(resolve => {
          setTimeout(() => {
            originalSetItem(key, value);
            resolve();
          }, delay);
        }) as any;
      };

      localStorage.getItem = (key: string) => {
        return new Promise(resolve => {
          setTimeout(() => {
            resolve(originalGetItem(key));
          }, delay);
        }) as any;
      };
    }, delayMs);
  }
}

// ============================================
// 3. Docker/Container Resource Limits
// ============================================

const DOCKER_RESOURCE_COMMANDS = {
  // CPU limits
  cpuLimit: 'docker run --cpus=0.5 myapp',           // 50% of one CPU
  cpuShares: 'docker run --cpu-shares=512 myapp',    // Relative weight
  cpuPeriod: 'docker run --cpu-period=100000 --cpu-quota=50000 myapp',

  // Memory limits
  memoryLimit: 'docker run --memory=512m myapp',     // Hard limit
  memorySwap: 'docker run --memory=512m --memory-swap=1g myapp',
  memoryReservation: 'docker run --memory-reservation=256m myapp',

  // Combined stress test
  stressTest: 'docker run --cpus=0.5 --memory=256m myapp',
};

// ============================================
// 4. Kubernetes Resource Limits
// ============================================

const K8S_RESOURCE_MANIFEST = `
apiVersion: v1
kind: Pod
metadata:
  name: resource-limited-app
spec:
  containers:
  - name: app
    image: myapp:latest
    resources:
      requests:
        memory: "256Mi"
        cpu: "250m"
      limits:
        memory: "512Mi"
        cpu: "500m"
    # Chaos testing with LimitRange
    # This will cause OOMKilled if exceeded
`;

// ============================================
// 5. Resource Test Scenarios
// ============================================

interface ResourceTestScenario {
  name: string;
  resourceType: string;
  setup: string;
  expectedBehavior: string;
  recoveryTest: string;
}

const RESOURCE_TEST_SCENARIOS: ResourceTestScenario[] = [
  {
    name: 'CPU Throttling',
    resourceType: 'CPU',
    setup: 'Throttle CPU to 4x slowdown',
    expectedBehavior: 'UI remains responsive, animations may stutter',
    recoveryTest: 'Performance returns to normal after throttle removed',
  },
  {
    name: 'Memory Pressure',
    resourceType: 'Memory',
    setup: 'Allocate 80% of available heap',
    expectedBehavior: 'App triggers GC, may show memory warning',
    recoveryTest: 'Memory freed after pressure removed',
  },
  {
    name: 'Storage Quota',
    resourceType: 'Disk',
    setup: 'Fill localStorage to quota',
    expectedBehavior: 'QuotaExceededError handled gracefully',
    recoveryTest: 'App continues after clearing storage',
  },
  {
    name: 'Slow I/O',
    resourceType: 'Disk',
    setup: 'Add 500ms delay to storage operations',
    expectedBehavior: 'Loading indicators shown, no UI freeze',
    recoveryTest: 'Normal speed after delay removed',
  },
];

// ============================================
// 6. Example Usage
// ============================================

function exampleResourceLimits(): void {
  console.log('='.repeat(50));
  console.log('🔧 RESOURCE LIMITS CHAOS TESTING');
  console.log('='.repeat(50));

  // Resource limits
  console.log('\n1️⃣ Resource Limit Types:\n');
  RESOURCE_LIMITS.forEach(limit => {
    console.log(`   ${limit.type}: ${limit.limit}${limit.unit} - ${limit.description}`);
  });

  // Docker commands
  console.log('\n2️⃣ Docker Resource Commands:\n');
  console.log(`   CPU: ${DOCKER_RESOURCE_COMMANDS.cpuLimit}`);
  console.log(`   Memory: ${DOCKER_RESOURCE_COMMANDS.memoryLimit}`);

  // Test scenarios
  console.log('\n3️⃣ Test Scenarios:\n');
  RESOURCE_TEST_SCENARIOS.slice(0, 2).forEach(scenario => {
    console.log(`   ${scenario.name}:`);
    console.log(`     Setup: ${scenario.setup}`);
    console.log(`     Expected: ${scenario.expectedBehavior}`);
  });
}

// Run example
exampleResourceLimits();

/**
 * EXERCISE:
 * 1. Test your app with CPU throttling (4x, 6x slowdown)
 * 2. Simulate memory pressure and verify GC behavior
 * 3. Test localStorage quota exceeded handling
 * 4. Verify graceful degradation under resource pressure
 * 5. Test recovery after resources are restored
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you test memory leaks with chaos testing?
 * A1: Apply memory pressure, run operations repeatedly,
 *     monitor heap growth. Leaks will cause OOM faster.
 *
 * Q2: What's the difference between CPU limit and throttle?
 * A2: Limit caps total CPU time (container level).
 *     Throttle slows execution (browser/process level).
 */

/**
 * LEARNING:
 * - Resource limits reveal performance bottlenecks
 * - CPU throttling tests UI responsiveness
 * - Memory pressure tests GC and leak handling
 * - Always test recovery after constraints removed
 *
 * ONE LINER:
 * "Resource chaos: Find the breaking point before users do."
 */

export { ResourceChaosController, RESOURCE_LIMITS, RESOURCE_TEST_SCENARIOS };
