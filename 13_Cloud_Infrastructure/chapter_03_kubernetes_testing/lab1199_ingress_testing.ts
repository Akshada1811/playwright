/**
 * Lab 1199: Kubernetes Ingress Testing
 *
 * CONCEPT:
 * Ingress exposes HTTP/HTTPS routes from outside the cluster to services
 * within the cluster. For test automation, Ingress enables external access
 * to test applications and provides features like TLS, path-based routing.
 *
 * BULLET POINTS:
 * - Ingress controllers (nginx, traefik)
 * - Path-based routing
 * - TLS termination
 * - Host-based routing
 * - Testing Ingress configurations
 *
 * EXAMPLES:
 * - Expose test environments
 * - Multi-tenant test infrastructure
 * - TLS testing
 */

// ============================================
// 1. Ingress Configuration
// ============================================

interface IngressConfig {
  name: string;
  host: string;
  paths: IngressPath[];
  tls?: TLSConfig;
  annotations?: Record<string, string>;
}

interface IngressPath {
  path: string;
  pathType: 'Prefix' | 'Exact' | 'ImplementationSpecific';
  serviceName: string;
  servicePort: number;
}

interface TLSConfig {
  secretName: string;
  hosts: string[];
}

// ============================================
// 2. Ingress YAML Examples
// ============================================

const BASIC_INGRESS_YAML = `
# Basic Ingress for test application
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: test-app-ingress
  namespace: test-automation
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  rules:
    - host: test.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: app-under-test
                port:
                  number: 80
`;

const MULTI_PATH_INGRESS_YAML = `
# Multi-path Ingress for test infrastructure
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: test-infra-ingress
  namespace: test-automation
  annotations:
    nginx.ingress.kubernetes.io/proxy-body-size: "50m"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "300"
spec:
  ingressClassName: nginx
  rules:
    - host: test-infra.example.com
      http:
        paths:
          - path: /app
            pathType: Prefix
            backend:
              service:
                name: app-under-test
                port:
                  number: 80
          - path: /reports
            pathType: Prefix
            backend:
              service:
                name: playwright-report
                port:
                  number: 8080
          - path: /selenium
            pathType: Prefix
            backend:
              service:
                name: selenium-hub
                port:
                  number: 4444
`;

const TLS_INGRESS_YAML = `
# TLS-enabled Ingress
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: secure-test-ingress
  namespace: test-automation
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - secure-test.example.com
      secretName: secure-test-tls
  rules:
    - host: secure-test.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: app-under-test
                port:
                  number: 80
`;

// ============================================
// 3. Ingress Manager
// ============================================

class IngressManager {
  private namespace: string;

  constructor(namespace: string = 'test-automation') {
    this.namespace = namespace;
  }

  // Create Ingress YAML
  createIngress(config: IngressConfig): string {
    const annotations = config.annotations
      ? Object.entries(config.annotations)
          .map(([k, v]) => `    ${k}: "${v}"`)
          .join('\n')
      : '';

    const tlsSection = config.tls
      ? `
  tls:
    - hosts:
${config.tls.hosts.map(h => `        - ${h}`).join('\n')}
      secretName: ${config.tls.secretName}`
      : '';

    const paths = config.paths
      .map(
        p => `
          - path: ${p.path}
            pathType: ${p.pathType}
            backend:
              service:
                name: ${p.serviceName}
                port:
                  number: ${p.servicePort}`
      )
      .join('');

    return `
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${config.name}
  namespace: ${this.namespace}
  annotations:
${annotations}
spec:
  ingressClassName: nginx${tlsSection}
  rules:
    - host: ${config.host}
      http:
        paths:${paths}
`;
  }

  // Get Ingress URL
  getIngressUrl(host: string, path: string = '/', https: boolean = false): string {
    const protocol = https ? 'https' : 'http';
    return `${protocol}://${host}${path}`;
  }

  // Test Ingress connectivity
  getTestCommand(host: string, path: string = '/'): string {
    return `curl -H "Host: ${host}" http://$(kubectl get svc -n ingress-nginx ingress-nginx-controller -o jsonpath='{.status.loadBalancer.ingress[0].ip}')${path}`;
  }
}

// ============================================
// 4. Example Usage
// ============================================

function exampleIngressTesting(): void {
  console.log('='.repeat(50));
  console.log('🌐 KUBERNETES INGRESS TESTING');
  console.log('='.repeat(50));

  // Ingress features
  console.log('\n1️⃣ Ingress Features:\n');
  console.log('   • Host-based routing');
  console.log('   • Path-based routing');
  console.log('   • TLS termination');
  console.log('   • Load balancing');

  // Create Ingress
  console.log('\n2️⃣ Ingress Configuration:\n');
  const manager = new IngressManager();
  const config: IngressConfig = {
    name: 'test-app-ingress',
    host: 'test.example.com',
    paths: [
      { path: '/', pathType: 'Prefix', serviceName: 'app-under-test', servicePort: 80 },
    ],
    annotations: {
      'nginx.ingress.kubernetes.io/rewrite-target': '/',
    },
  };
  console.log(`   Host: ${config.host}`);
  console.log(`   Paths: ${config.paths.map(p => p.path).join(', ')}`);

  // URL
  console.log('\n3️⃣ Access URL:\n');
  console.log(`   ${manager.getIngressUrl('test.example.com')}`);

  // Test command
  console.log('\n4️⃣ Test Connectivity:\n');
  console.log(`   ${manager.getTestCommand('test.example.com')}`);
}

// Run example
exampleIngressTesting();

/**
 * EXERCISE:
 * 1. Create Ingress for test application
 * 2. Configure path-based routing
 * 3. Enable TLS with cert-manager
 * 4. Test Ingress connectivity
 * 5. Configure rate limiting
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use Ingress vs LoadBalancer Service?
 * A1: Use Ingress for HTTP/HTTPS with routing features.
 *     Use LoadBalancer for non-HTTP or simple access.
 *     Ingress is more cost-effective (one LB for many services).
 *
 * Q2: How do you test TLS configuration?
 * A2: Use curl with -v flag to see TLS handshake.
 *     Check certificate with openssl s_client.
 *     Playwright can test HTTPS pages directly.
 */

/**
 * LEARNING:
 * - Ingress provides HTTP routing
 * - Path-based routing enables multi-service access
 * - TLS termination secures traffic
 * - Annotations customize Ingress behavior
 *
 * ONE LINER:
 * "Ingress: Your cluster's front door."
 */

export { IngressManager, BASIC_INGRESS_YAML, TLS_INGRESS_YAML };
