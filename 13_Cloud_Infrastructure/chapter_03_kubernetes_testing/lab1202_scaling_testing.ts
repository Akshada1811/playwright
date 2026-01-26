/**
 * Lab 1202: Kubernetes Scaling for Test Infrastructure
 *
 * CONCEPT:
 * Kubernetes provides multiple scaling mechanisms: manual scaling, HPA
 * (Horizontal Pod Autoscaler), and VPA (Vertical Pod Autoscaler). For
 * test automation, scaling enables running more tests in parallel.
 *
 * BULLET POINTS:
 * - Manual scaling (kubectl scale)
 * - Horizontal Pod Autoscaler (HPA)
 * - Vertical Pod Autoscaler (VPA)
 * - Cluster Autoscaler
 * - KEDA for event-driven scaling
 *
 * EXAMPLES:
 * - Scale test runners based on queue
 * - Auto-scale during CI/CD
 * - Cost-optimized scaling
 */

// ============================================
// 1. Manual Scaling
// ============================================

const MANUAL_SCALING_COMMANDS = {
  scaleUp: 'kubectl scale deployment/playwright-runner --replicas=10 -n test-automation',
  scaleDown: 'kubectl scale deployment/playwright-runner --replicas=1 -n test-automation',
  scaleToZero: 'kubectl scale deployment/playwright-runner --replicas=0 -n test-automation',
  checkReplicas: 'kubectl get deployment playwright-runner -n test-automation -o jsonpath="{.spec.replicas}"',
};

// ============================================
// 2. Horizontal Pod Autoscaler (HPA)
// ============================================

const HPA_YAML = `
# HPA for test runners
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: playwright-runner-hpa
  namespace: test-automation
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: playwright-runner
  minReplicas: 1
  maxReplicas: 20
  metrics:
    # Scale based on CPU
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    # Scale based on memory
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
    # Scale based on custom metric (test queue length)
    - type: External
      external:
        metric:
          name: test_queue_length
          selector:
            matchLabels:
              queue: playwright-tests
        target:
          type: AverageValue
          averageValue: "5"
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 30
      policies:
        - type: Pods
          value: 4
          periodSeconds: 30
        - type: Percent
          value: 100
          periodSeconds: 30
      selectPolicy: Max
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Pods
          value: 1
          periodSeconds: 60
`;

// ============================================
// 3. KEDA (Event-Driven Autoscaling)
// ============================================

const KEDA_SCALEDOBJECT_YAML = `
# KEDA ScaledObject for queue-based scaling
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: playwright-runner-scaler
  namespace: test-automation
spec:
  scaleTargetRef:
    name: playwright-runner
  minReplicaCount: 0
  maxReplicaCount: 50
  pollingInterval: 15
  cooldownPeriod: 300
  triggers:
    # Scale based on Redis queue length
    - type: redis
      metadata:
        address: redis.test-automation.svc.cluster.local:6379
        listName: test-queue
        listLength: "5"
    # Scale based on AWS SQS queue
    - type: aws-sqs-queue
      metadata:
        queueURL: https://sqs.us-east-1.amazonaws.com/123456789/test-queue
        queueLength: "10"
        awsRegion: us-east-1
`;

// ============================================
// 4. Scaling Manager
// ============================================

interface ScalingConfig {
  minReplicas: number;
  maxReplicas: number;
  targetCPU: number;
  targetMemory: number;
  scaleUpStabilization: number;
  scaleDownStabilization: number;
}

class ScalingManager {
  private namespace: string;

  constructor(namespace: string = 'test-automation') {
    this.namespace = namespace;
  }

  // Manual scale
  scaleCommand(deploymentName: string, replicas: number): string {
    return `kubectl scale deployment/${deploymentName} --replicas=${replicas} -n ${this.namespace}`;
  }

  // Get current replicas
  getReplicasCommand(deploymentName: string): string {
    return `kubectl get deployment ${deploymentName} -n ${this.namespace} -o jsonpath='{.status.readyReplicas}'`;
  }

  // Create HPA command
  createHPACommand(deploymentName: string, config: ScalingConfig): string {
    return `kubectl autoscale deployment ${deploymentName} \\
      --min=${config.minReplicas} \\
      --max=${config.maxReplicas} \\
      --cpu-percent=${config.targetCPU} \\
      -n ${this.namespace}`;
  }

  // Get HPA status
  getHPAStatusCommand(hpaName: string): string {
    return `kubectl get hpa ${hpaName} -n ${this.namespace}`;
  }

  // Watch scaling events
  watchScalingCommand(deploymentName: string): string {
    return `kubectl get pods -l app=${deploymentName} -n ${this.namespace} -w`;
  }
}

// ============================================
// 5. Scaling Strategies
// ============================================

const SCALING_STRATEGIES = {
  conservative: {
    description: 'Slow scale up, slow scale down',
    minReplicas: 2,
    maxReplicas: 10,
    scaleUpStabilization: 120,
    scaleDownStabilization: 600,
    useCase: 'Production environments',
  },
  aggressive: {
    description: 'Fast scale up, moderate scale down',
    minReplicas: 1,
    maxReplicas: 50,
    scaleUpStabilization: 30,
    scaleDownStabilization: 300,
    useCase: 'CI/CD pipelines',
  },
  costOptimized: {
    description: 'Scale to zero when idle',
    minReplicas: 0,
    maxReplicas: 20,
    scaleUpStabilization: 0,
    scaleDownStabilization: 180,
    useCase: 'Development/testing',
  },
};

// ============================================
// 6. Example Usage
// ============================================

function exampleScalingTesting(): void {
  console.log('='.repeat(50));
  console.log('📈 KUBERNETES SCALING FOR TESTS');
  console.log('='.repeat(50));

  // Scaling types
  console.log('\n1️⃣ Scaling Types:\n');
  console.log('   Manual: kubectl scale');
  console.log('   HPA: CPU/Memory based');
  console.log('   KEDA: Event-driven (queues)');

  // Manager commands
  console.log('\n2️⃣ Scaling Commands:\n');
  const manager = new ScalingManager();
  console.log(`   Scale up: ${manager.scaleCommand('playwright-runner', 10)}`);
  console.log(`   Get replicas: ${manager.getReplicasCommand('playwright-runner')}`);

  // Strategies
  console.log('\n3️⃣ Scaling Strategies:\n');
  Object.entries(SCALING_STRATEGIES).forEach(([name, strategy]) => {
    console.log(`   ${name}: ${strategy.description}`);
    console.log(`     Min: ${strategy.minReplicas}, Max: ${strategy.maxReplicas}`);
  });

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Set resource requests for accurate scaling');
  console.log('   • Use stabilization windows to prevent flapping');
  console.log('   • Consider KEDA for queue-based scaling');
  console.log('   • Monitor scaling events');
}

// Run example
exampleScalingTesting();

/**
 * EXERCISE:
 * 1. Configure HPA for test runners
 * 2. Implement KEDA for queue-based scaling
 * 3. Test scaling behavior under load
 * 4. Optimize scaling parameters
 * 5. Monitor scaling metrics
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you prevent scaling flapping?
 * A1: Use stabilization windows in HPA behavior.
 *     Set appropriate cooldown periods.
 *     Use multiple metrics for scaling decisions.
 *
 * Q2: How do you scale to zero?
 * A2: Use KEDA which supports scale-to-zero.
 *     Standard HPA minimum is 1 replica.
 *     KEDA activates pods when events arrive.
 */

/**
 * LEARNING:
 * - HPA scales based on resource metrics
 * - KEDA enables event-driven scaling
 * - Stabilization prevents rapid scaling changes
 * - Scale-to-zero reduces costs when idle
 *
 * ONE LINER:
 * "Scaling: Run 1 test or 1000, Kubernetes handles it."
 */

export { ScalingManager, SCALING_STRATEGIES, HPA_YAML };
