/**
 * Lab 1198: Kubernetes Service Testing
 *
 * CONCEPT:
 * Kubernetes Services provide stable network endpoints for accessing pods.
 * For test automation, Services enable test runners to access applications
 * under test and expose test infrastructure to external systems.
 *
 * BULLET POINTS:
 * - Service types (ClusterIP, NodePort, LoadBalancer)
 * - Service discovery
 * - Port mapping
 * - Testing service connectivity
 * - DNS resolution in K8s
 *
 * EXAMPLES:
 * - Expose test application
 * - Access Selenium Grid
 * - Service mesh testing
 */

// ============================================
// 1. Service Types
// ============================================

type ServiceType = 'ClusterIP' | 'NodePort' | 'LoadBalancer' | 'ExternalName';

interface ServiceConfig {
  name: string;
  type: ServiceType;
  selector: Record<string, string>;
  ports: PortMapping[];
}

interface PortMapping {
  name: string;
  port: number;
  targetPort: number;
  nodePort?: number;
  protocol: 'TCP' | 'UDP';
}

// ============================================
// 2. Service YAML Examples
// ============================================

const CLUSTERIP_SERVICE_YAML = `
# ClusterIP Service - Internal access only
apiVersion: v1
kind: Service
metadata:
  name: app-under-test
  namespace: test-automation
spec:
  type: ClusterIP
  selector:
    app: web-app
  ports:
    - name: http
      port: 80
      targetPort: 3000
      protocol: TCP
`;

const NODEPORT_SERVICE_YAML = `
# NodePort Service - External access via node IP
apiVersion: v1
kind: Service
metadata:
  name: playwright-report
  namespace: test-automation
spec:
  type: NodePort
  selector:
    app: playwright-report-server
  ports:
    - name: http
      port: 80
      targetPort: 8080
      nodePort: 30080
      protocol: TCP
`;

const LOADBALANCER_SERVICE_YAML = `
# LoadBalancer Service - Cloud provider load balancer
apiVersion: v1
kind: Service
metadata:
  name: selenium-hub
  namespace: test-automation
  annotations:
    service.beta.kubernetes.io/aws-load-balancer-type: "nlb"
spec:
  type: LoadBalancer
  selector:
    app: selenium-hub
  ports:
    - name: http
      port: 4444
      targetPort: 4444
      protocol: TCP
`;

// ============================================
// 3. Service Manager
// ============================================

class ServiceManager {
  private namespace: string;

  constructor(namespace: string = 'test-automation') {
    this.namespace = namespace;
  }

  // Create service YAML
  createService(config: ServiceConfig): string {
    const ports = config.ports.map(p => `
    - name: ${p.name}
      port: ${p.port}
      targetPort: ${p.targetPort}
      protocol: ${p.protocol}${p.nodePort ? `\n      nodePort: ${p.nodePort}` : ''}`).join('');

    return `
apiVersion: v1
kind: Service
metadata:
  name: ${config.name}
  namespace: ${this.namespace}
spec:
  type: ${config.type}
  selector:
${Object.entries(config.selector).map(([k, v]) => `    ${k}: ${v}`).join('\n')}
  ports:${ports}
`;
  }

  // Get service URL
  getServiceUrl(serviceName: string, port: number): string {
    return `http://${serviceName}.${this.namespace}.svc.cluster.local:${port}`;
  }

  // Get external URL (for LoadBalancer)
  getExternalUrlCommand(serviceName: string): string {
    return `kubectl get svc ${serviceName} -n ${this.namespace} -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'`;
  }

  // Test service connectivity
  getConnectivityTestCommand(serviceName: string, port: number): string {
    return `kubectl run test-connection --rm -i --restart=Never --image=busybox -- wget -qO- http://${serviceName}:${port}/health`;
  }
}

// ============================================
// 4. Service Discovery in Tests
// ============================================

const PLAYWRIGHT_SERVICE_DISCOVERY = `
// playwright.config.ts with K8s service discovery
import { defineConfig } from '@playwright/test';

// In K8s, services are accessible via DNS
const isK8s = process.env.KUBERNETES_SERVICE_HOST !== undefined;

const baseURL = isK8s
  ? 'http://app-under-test.test-automation.svc.cluster.local'
  : process.env.BASE_URL || 'http://localhost:3000';

export default defineConfig({
  use: {
    baseURL,
  },
});
`;

// ============================================
// 5. Example Usage
// ============================================

function exampleServiceTesting(): void {
  console.log('='.repeat(50));
  console.log('🌐 KUBERNETES SERVICE TESTING');
  console.log('='.repeat(50));

  // Service types
  console.log('\n1️⃣ Service Types:\n');
  console.log('   ClusterIP  - Internal cluster access');
  console.log('   NodePort   - External via node IP:port');
  console.log('   LoadBalancer - Cloud load balancer');

  // Create service
  console.log('\n2️⃣ Service Configuration:\n');
  const manager = new ServiceManager();
  const config: ServiceConfig = {
    name: 'app-under-test',
    type: 'ClusterIP',
    selector: { app: 'web-app' },
    ports: [{ name: 'http', port: 80, targetPort: 3000, protocol: 'TCP' }],
  };
  console.log(`   Name: ${config.name}`);
  console.log(`   Type: ${config.type}`);
  console.log(`   Port: ${config.ports[0].port} → ${config.ports[0].targetPort}`);

  // Service URL
  console.log('\n3️⃣ Service Discovery:\n');
  const url = manager.getServiceUrl('app-under-test', 80);
  console.log(`   Internal URL: ${url}`);

  // Connectivity test
  console.log('\n4️⃣ Connectivity Test:\n');
  console.log(`   ${manager.getConnectivityTestCommand('app-under-test', 80)}`);
}

// Run example
exampleServiceTesting();

/**
 * EXERCISE:
 * 1. Create ClusterIP service for app under test
 * 2. Create NodePort service for test reports
 * 3. Test service connectivity from test pod
 * 4. Configure Playwright to use K8s services
 * 5. Set up LoadBalancer for Selenium Grid
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Which service type should you use for test infrastructure?
 * A1: ClusterIP for internal services (app under test).
 *     LoadBalancer for external access (Selenium Grid).
 *     NodePort for development/debugging.
 *
 * Q2: How do you access services from test pods?
 * A2: Use DNS: service-name.namespace.svc.cluster.local
 *     Or short form: service-name (same namespace)
 */

/**
 * LEARNING:
 * - Services provide stable network endpoints
 * - ClusterIP is default and most secure
 * - DNS enables service discovery
 * - LoadBalancer integrates with cloud providers
 *
 * ONE LINER:
 * "Services: The network glue of Kubernetes."
 */

export { ServiceManager, CLUSTERIP_SERVICE_YAML, LOADBALANCER_SERVICE_YAML };
