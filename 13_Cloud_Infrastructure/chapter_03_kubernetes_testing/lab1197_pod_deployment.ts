/**
 * Lab 1197: Kubernetes Pod Deployment for Test Runners
 *
 * CONCEPT:
 * Deployments in Kubernetes manage the lifecycle of pods, ensuring the
 * desired number of replicas are running. For test automation, Deployments
 * enable scalable test runner pools with automatic recovery.
 *
 * BULLET POINTS:
 * - Deployment vs Pod vs Job
 * - Replica management
 * - Rolling updates
 * - Resource requests and limits
 * - Health checks (liveness/readiness)
 *
 * EXAMPLES:
 * - Playwright test runner deployment
 * - Selenium Grid on Kubernetes
 * - Auto-scaling test infrastructure
 */

// ============================================
// 1. Deployment Configuration
// ============================================

interface DeploymentConfig {
  name: string;
  replicas: number;
  image: string;
  resources: ResourceRequirements;
  env: Record<string, string>;
  healthCheck?: HealthCheck;
}

interface ResourceRequirements {
  requests: { cpu: string; memory: string };
  limits: { cpu: string; memory: string };
}

interface HealthCheck {
  path: string;
  port: number;
  initialDelaySeconds: number;
  periodSeconds: number;
}

// ============================================
// 2. Test Runner Deployment YAML
// ============================================

const TEST_RUNNER_DEPLOYMENT_YAML = `
# playwright-runner-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: playwright-runner
  namespace: test-automation
  labels:
    app: playwright-runner
    component: test-infrastructure
spec:
  replicas: 3
  selector:
    matchLabels:
      app: playwright-runner
  template:
    metadata:
      labels:
        app: playwright-runner
    spec:
      containers:
        - name: playwright
          image: mcr.microsoft.com/playwright:v1.40.0-focal
          command: ["tail", "-f", "/dev/null"]  # Keep alive for test execution
          resources:
            requests:
              memory: "2Gi"
              cpu: "1"
            limits:
              memory: "4Gi"
              cpu: "2"
          env:
            - name: CI
              value: "true"
            - name: NODE_ENV
              value: "test"
          volumeMounts:
            - name: test-workspace
              mountPath: /app
            - name: test-results
              mountPath: /app/test-results
          livenessProbe:
            exec:
              command: ["node", "--version"]
            initialDelaySeconds: 10
            periodSeconds: 30
          readinessProbe:
            exec:
              command: ["npx", "playwright", "--version"]
            initialDelaySeconds: 15
            periodSeconds: 10
      volumes:
        - name: test-workspace
          emptyDir: {}
        - name: test-results
          persistentVolumeClaim:
            claimName: test-results-pvc
`;

// ============================================
// 3. Deployment Manager
// ============================================

class DeploymentManager {
  private namespace: string;

  constructor(namespace: string = 'test-automation') {
    this.namespace = namespace;
  }

  // Create deployment YAML
  createDeployment(config: DeploymentConfig): string {
    return `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${config.name}
  namespace: ${this.namespace}
spec:
  replicas: ${config.replicas}
  selector:
    matchLabels:
      app: ${config.name}
  template:
    metadata:
      labels:
        app: ${config.name}
    spec:
      containers:
        - name: ${config.name}
          image: ${config.image}
          resources:
            requests:
              cpu: "${config.resources.requests.cpu}"
              memory: "${config.resources.requests.memory}"
            limits:
              cpu: "${config.resources.limits.cpu}"
              memory: "${config.resources.limits.memory}"
          env:
${Object.entries(config.env).map(([k, v]) => `            - name: ${k}\n              value: "${v}"`).join('\n')}
`;
  }

  // Scale deployment
  getScaleCommand(name: string, replicas: number): string {
    return `kubectl scale deployment/${name} --replicas=${replicas} -n ${this.namespace}`;
  }

  // Get deployment status
  getStatusCommand(name: string): string {
    return `kubectl rollout status deployment/${name} -n ${this.namespace}`;
  }

  // Restart deployment
  getRestartCommand(name: string): string {
    return `kubectl rollout restart deployment/${name} -n ${this.namespace}`;
  }
}

// ============================================
// 4. Auto-Scaling Configuration
// ============================================

const HPA_YAML = `
# Horizontal Pod Autoscaler for test runners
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
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
        - type: Pods
          value: 2
          periodSeconds: 60
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Pods
          value: 1
          periodSeconds: 120
`;

// ============================================
// 5. Example Usage
// ============================================

function examplePodDeployment(): void {
  console.log('='.repeat(50));
  console.log('🚀 KUBERNETES POD DEPLOYMENT');
  console.log('='.repeat(50));

  // Create deployment
  console.log('\n1️⃣ Deployment Configuration:\n');
  const manager = new DeploymentManager();
  const config: DeploymentConfig = {
    name: 'playwright-runner',
    replicas: 3,
    image: 'mcr.microsoft.com/playwright:v1.40.0-focal',
    resources: {
      requests: { cpu: '1', memory: '2Gi' },
      limits: { cpu: '2', memory: '4Gi' },
    },
    env: { CI: 'true', NODE_ENV: 'test' },
  };
  console.log(`   Name: ${config.name}`);
  console.log(`   Replicas: ${config.replicas}`);
  console.log(`   Image: ${config.image}`);

  // Scaling commands
  console.log('\n2️⃣ Scaling Commands:\n');
  console.log(`   Scale up: ${manager.getScaleCommand('playwright-runner', 5)}`);
  console.log(`   Scale down: ${manager.getScaleCommand('playwright-runner', 1)}`);

  // Auto-scaling
  console.log('\n3️⃣ Auto-Scaling (HPA):\n');
  console.log('   Min replicas: 1');
  console.log('   Max replicas: 10');
  console.log('   CPU target: 70%');

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Set resource requests and limits');
  console.log('   • Use liveness and readiness probes');
  console.log('   • Configure HPA for auto-scaling');
  console.log('   • Use PVCs for test results');
}

// Run example
examplePodDeployment();

/**
 * EXERCISE:
 * 1. Create Playwright runner deployment
 * 2. Configure resource limits
 * 3. Add health checks
 * 4. Set up HPA for auto-scaling
 * 5. Implement rolling updates
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use Deployment vs Job?
 * A1: Use Deployment for long-running test runners.
 *     Use Job for one-time test execution.
 *     Deployment keeps pods running; Job runs to completion.
 *
 * Q2: How do you handle test runner failures?
 * A2: Configure liveness probes to detect failures.
 *     Kubernetes automatically restarts failed pods.
 *     Use PodDisruptionBudget for availability.
 */

/**
 * LEARNING:
 * - Deployments manage pod lifecycle
 * - Resource limits prevent resource starvation
 * - Health checks enable automatic recovery
 * - HPA scales based on resource usage
 *
 * ONE LINER:
 * "Deployments: Your test runners, always ready."
 */

export { DeploymentManager, TEST_RUNNER_DEPLOYMENT_YAML, HPA_YAML };
