/**
 * Lab 1204: Complete Kubernetes Test Infrastructure
 *
 * CONCEPT:
 * This lab brings together all Kubernetes concepts into a complete,
 * production-ready test infrastructure. It includes deployment, services,
 * ingress, scaling, monitoring, and CI/CD integration.
 *
 * BULLET POINTS:
 * - Complete infrastructure architecture
 * - Production-ready configurations
 * - CI/CD integration
 * - Monitoring and alerting
 * - Best practices checklist
 *
 * EXAMPLES:
 * - Full Playwright test infrastructure
 * - GitHub Actions + K8s integration
 * - Complete observability stack
 */

// ============================================
// 1. Complete K8s Test Framework
// ============================================

interface K8sTestConfig {
  namespace: string;
  appName: string;
  replicas: number;
  image: string;
  resources: ResourceConfig;
  scaling: ScalingConfig;
  monitoring: boolean;
}

interface ResourceConfig {
  cpuRequest: string;
  cpuLimit: string;
  memoryRequest: string;
  memoryLimit: string;
}

interface ScalingConfig {
  minReplicas: number;
  maxReplicas: number;
  targetCPU: number;
}

class K8sTestFramework {
  private config: K8sTestConfig;

  constructor(config: K8sTestConfig) {
    this.config = config;
  }

  // Generate complete namespace
  generateNamespace(): string {
    return `
apiVersion: v1
kind: Namespace
metadata:
  name: ${this.config.namespace}
  labels:
    app: ${this.config.appName}
    environment: test
`;
  }

  // Generate complete deployment
  generateDeployment(): string {
    return `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${this.config.appName}
  namespace: ${this.config.namespace}
spec:
  replicas: ${this.config.replicas}
  selector:
    matchLabels:
      app: ${this.config.appName}
  template:
    metadata:
      labels:
        app: ${this.config.appName}
    spec:
      containers:
        - name: playwright
          image: ${this.config.image}
          resources:
            requests:
              cpu: "${this.config.resources.cpuRequest}"
              memory: "${this.config.resources.memoryRequest}"
            limits:
              cpu: "${this.config.resources.cpuLimit}"
              memory: "${this.config.resources.memoryLimit}"
          ports:
            - containerPort: 8080
              name: http
            - containerPort: 9090
              name: metrics
          livenessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
            initialDelaySeconds: 5
            periodSeconds: 5
`;
  }

  // Generate HPA
  generateHPA(): string {
    return `
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ${this.config.appName}-hpa
  namespace: ${this.config.namespace}
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ${this.config.appName}
  minReplicas: ${this.config.scaling.minReplicas}
  maxReplicas: ${this.config.scaling.maxReplicas}
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: ${this.config.scaling.targetCPU}
`;
  }

  // Generate all manifests
  generateAllManifests(): string {
    return [
      this.generateNamespace(),
      '---',
      this.generateDeployment(),
      '---',
      this.generateHPA(),
    ].join('\n');
  }
}

// ============================================
// 2. GitHub Actions Integration
// ============================================

const GITHUB_ACTIONS_K8S_WORKFLOW = `
# .github/workflows/k8s-tests.yml
name: K8s Playwright Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  CLUSTER_NAME: test-cluster
  NAMESPACE: test-automation

jobs:
  deploy-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Configure kubectl
        uses: azure/k8s-set-context@v3
        with:
          kubeconfig: \${{ secrets.KUBECONFIG }}

      - name: Deploy test infrastructure
        run: |
          kubectl apply -f k8s/namespace.yaml
          kubectl apply -f k8s/configmap.yaml
          kubectl apply -f k8s/deployment.yaml
          kubectl apply -f k8s/service.yaml
          kubectl rollout status deployment/playwright-runner -n \$NAMESPACE

      - name: Run tests
        run: |
          kubectl create job playwright-test-\${{ github.run_id }} \\
            --from=cronjob/playwright-tests \\
            -n \$NAMESPACE
          kubectl wait --for=condition=complete \\
            job/playwright-test-\${{ github.run_id }} \\
            -n \$NAMESPACE --timeout=30m

      - name: Get test results
        if: always()
        run: |
          kubectl logs job/playwright-test-\${{ github.run_id }} -n \$NAMESPACE
          kubectl cp \$NAMESPACE/playwright-test-\${{ github.run_id }}:/app/test-results ./test-results

      - name: Upload results
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: test-results/
`;

// ============================================
// 3. K8s Testing Checklist
// ============================================

const K8S_TESTING_CHECKLIST = {
  infrastructure: [
    '✅ Namespace created with proper labels',
    '✅ Resource quotas configured',
    '✅ Network policies defined',
    '✅ RBAC roles and bindings set up',
  ],
  deployment: [
    '✅ Deployment with proper resource limits',
    '✅ Liveness and readiness probes',
    '✅ Pod disruption budget',
    '✅ Anti-affinity rules for HA',
  ],
  networking: [
    '✅ Service for internal access',
    '✅ Ingress for external access',
    '✅ TLS configured',
    '✅ DNS resolution working',
  ],
  scaling: [
    '✅ HPA configured',
    '✅ Scaling policies tuned',
    '✅ Resource requests accurate',
    '✅ Cluster autoscaler enabled',
  ],
  monitoring: [
    '✅ Prometheus metrics exposed',
    '✅ Grafana dashboards created',
    '✅ Alert rules configured',
    '✅ Log aggregation set up',
  ],
  cicd: [
    '✅ GitHub Actions workflow',
    '✅ Automated deployment',
    '✅ Test result collection',
    '✅ Artifact storage',
  ],
};

// ============================================
// 4. Example Usage
// ============================================

function exampleCompleteK8s(): void {
  console.log('='.repeat(50));
  console.log('🚀 COMPLETE K8S TEST INFRASTRUCTURE');
  console.log('='.repeat(50));

  // Create framework
  const config: K8sTestConfig = {
    namespace: 'test-automation',
    appName: 'playwright-runner',
    replicas: 3,
    image: 'mcr.microsoft.com/playwright:v1.40.0-focal',
    resources: {
      cpuRequest: '1',
      cpuLimit: '2',
      memoryRequest: '2Gi',
      memoryLimit: '4Gi',
    },
    scaling: {
      minReplicas: 1,
      maxReplicas: 20,
      targetCPU: 70,
    },
    monitoring: true,
  };

  const framework = new K8sTestFramework(config);

  // Show configuration
  console.log('\n1️⃣ Configuration:\n');
  console.log(`   Namespace: ${config.namespace}`);
  console.log(`   App: ${config.appName}`);
  console.log(`   Replicas: ${config.replicas}`);
  console.log(`   Scaling: ${config.scaling.minReplicas}-${config.scaling.maxReplicas}`);

  // Show checklist
  console.log('\n2️⃣ Deployment Checklist:\n');
  Object.entries(K8S_TESTING_CHECKLIST).forEach(([category, items]) => {
    console.log(`   ${category.toUpperCase()}:`);
    items.slice(0, 2).forEach(item => console.log(`     ${item}`));
  });

  // Commands
  console.log('\n3️⃣ Deployment Commands:\n');
  console.log('   kubectl apply -f k8s/');
  console.log('   kubectl rollout status deployment/playwright-runner');
  console.log('   kubectl get pods -n test-automation');

  // Generate manifests
  console.log('\n4️⃣ Generated Manifests:\n');
  console.log('   ✓ Namespace');
  console.log('   ✓ Deployment');
  console.log('   ✓ HPA');
}

// Run example
exampleCompleteK8s();

/**
 * EXERCISE:
 * 1. Deploy complete test infrastructure
 * 2. Configure CI/CD pipeline
 * 3. Set up monitoring stack
 * 4. Run tests in K8s
 * 5. Analyze results and metrics
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you ensure high availability for test infrastructure?
 * A1: Use multiple replicas with anti-affinity rules.
 *     Configure pod disruption budgets.
 *     Deploy across multiple availability zones.
 *
 * Q2: How do you optimize costs for K8s test infrastructure?
 * A2: Use HPA to scale based on demand.
 *     Scale to zero when not in use (KEDA).
 *     Use spot/preemptible instances.
 *     Right-size resource requests.
 */

/**
 * LEARNING:
 * - Complete K8s infrastructure requires multiple components
 * - CI/CD integration automates deployment and testing
 * - Monitoring provides visibility into test execution
 * - Checklists ensure nothing is missed
 *
 * ONE LINER:
 * "Kubernetes: Your test infrastructure, production-grade."
 */

export { K8sTestFramework, K8S_TESTING_CHECKLIST, GITHUB_ACTIONS_K8S_WORKFLOW };
