/**
 * Lab 1200: Helm Charts for Test Infrastructure
 *
 * CONCEPT:
 * Helm is the package manager for Kubernetes. Helm Charts package K8s
 * resources into reusable, versioned, and configurable deployments.
 * For test automation, Helm simplifies deploying test infrastructure.
 *
 * BULLET POINTS:
 * - Chart structure
 * - Values and templating
 * - Chart dependencies
 * - Release management
 * - Chart repositories
 *
 * EXAMPLES:
 * - Playwright test infrastructure chart
 * - Selenium Grid Helm chart
 * - Custom test runner chart
 */

// ============================================
// 1. Helm Chart Structure
// ============================================

const CHART_STRUCTURE = `
playwright-tests/
├── Chart.yaml           # Chart metadata
├── values.yaml          # Default configuration
├── templates/
│   ├── _helpers.tpl     # Template helpers
│   ├── deployment.yaml  # Test runner deployment
│   ├── service.yaml     # Service definition
│   ├── configmap.yaml   # Test configuration
│   ├── secret.yaml      # Credentials
│   ├── job.yaml         # Test execution job
│   └── ingress.yaml     # External access
└── charts/              # Dependencies
`;

// ============================================
// 2. Chart.yaml
// ============================================

const CHART_YAML = `
# Chart.yaml
apiVersion: v2
name: playwright-tests
description: Helm chart for Playwright test infrastructure
type: application
version: 1.0.0
appVersion: "1.40.0"
keywords:
  - playwright
  - testing
  - e2e
maintainers:
  - name: QA Team
    email: qa@example.com
dependencies:
  - name: redis
    version: "17.x.x"
    repository: "https://charts.bitnami.com/bitnami"
    condition: redis.enabled
`;

// ============================================
// 3. values.yaml
// ============================================

const VALUES_YAML = `
# values.yaml - Default configuration
replicaCount: 3

image:
  repository: mcr.microsoft.com/playwright
  tag: v1.40.0-focal
  pullPolicy: IfNotPresent

resources:
  requests:
    cpu: "1"
    memory: "2Gi"
  limits:
    cpu: "2"
    memory: "4Gi"

env:
  CI: "true"
  NODE_ENV: "test"
  BASE_URL: "http://app-under-test:80"

testConfig:
  retries: 2
  workers: 2
  timeout: 30000
  browsers:
    - chromium
    - firefox

ingress:
  enabled: true
  host: tests.example.com
  annotations:
    nginx.ingress.kubernetes.io/proxy-read-timeout: "300"

redis:
  enabled: false
  auth:
    enabled: false
`;

// ============================================
// 4. Deployment Template
// ============================================

const DEPLOYMENT_TEMPLATE = `
# templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "playwright-tests.fullname" . }}
  labels:
    {{- include "playwright-tests.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      {{- include "playwright-tests.selectorLabels" . | nindent 6 }}
  template:
    metadata:
      labels:
        {{- include "playwright-tests.selectorLabels" . | nindent 8 }}
    spec:
      containers:
        - name: playwright
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          imagePullPolicy: {{ .Values.image.pullPolicy }}
          resources:
            {{- toYaml .Values.resources | nindent 12 }}
          env:
            {{- range $key, $value := .Values.env }}
            - name: {{ $key }}
              value: {{ $value | quote }}
            {{- end }}
          volumeMounts:
            - name: test-config
              mountPath: /app/playwright.config.ts
              subPath: playwright.config.ts
      volumes:
        - name: test-config
          configMap:
            name: {{ include "playwright-tests.fullname" . }}-config
`;

// ============================================
// 5. Helm Manager
// ============================================

interface HelmRelease {
  name: string;
  chart: string;
  namespace: string;
  values: Record<string, any>;
}

class HelmManager {
  // Install chart
  getInstallCommand(release: HelmRelease): string {
    const valuesArgs = Object.entries(release.values)
      .map(([k, v]) => `--set ${k}=${v}`)
      .join(' ');

    return `helm install ${release.name} ${release.chart} -n ${release.namespace} ${valuesArgs}`;
  }

  // Upgrade chart
  getUpgradeCommand(release: HelmRelease): string {
    return `helm upgrade ${release.name} ${release.chart} -n ${release.namespace} --reuse-values`;
  }

  // Uninstall chart
  getUninstallCommand(releaseName: string, namespace: string): string {
    return `helm uninstall ${releaseName} -n ${namespace}`;
  }

  // List releases
  getListCommand(namespace: string): string {
    return `helm list -n ${namespace}`;
  }

  // Template (dry-run)
  getTemplateCommand(release: HelmRelease): string {
    return `helm template ${release.name} ${release.chart} -n ${release.namespace}`;
  }
}

// ============================================
// 6. Example Usage
// ============================================

function exampleHelmCharts(): void {
  console.log('='.repeat(50));
  console.log('📦 HELM CHARTS FOR TEST INFRASTRUCTURE');
  console.log('='.repeat(50));

  // Chart structure
  console.log('\n1️⃣ Chart Structure:\n');
  console.log(CHART_STRUCTURE);

  // Helm commands
  console.log('\n2️⃣ Helm Commands:\n');
  const manager = new HelmManager();
  const release: HelmRelease = {
    name: 'playwright-tests',
    chart: './playwright-tests',
    namespace: 'test-automation',
    values: { replicaCount: 5, 'image.tag': 'v1.41.0' },
  };
  console.log(`   Install: ${manager.getInstallCommand(release)}`);
  console.log(`   Upgrade: ${manager.getUpgradeCommand(release)}`);
  console.log(`   Uninstall: ${manager.getUninstallCommand(release.name, release.namespace)}`);

  // Values override
  console.log('\n3️⃣ Values Override:\n');
  console.log('   --set replicaCount=5');
  console.log('   --set image.tag=v1.41.0');
  console.log('   -f custom-values.yaml');

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  console.log('   • Version your charts');
  console.log('   • Use values.yaml for defaults');
  console.log('   • Document all values');
  console.log('   • Test with helm template');
}

// Run example
exampleHelmCharts();

/**
 * EXERCISE:
 * 1. Create Helm chart for Playwright tests
 * 2. Configure values for different environments
 * 3. Add chart dependencies
 * 4. Deploy using Helm
 * 5. Upgrade with new values
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you manage environment-specific configurations?
 * A1: Create separate values files (values-dev.yaml, values-prod.yaml).
 *     Use helm install -f values-dev.yaml.
 *     Override specific values with --set.
 *
 * Q2: How do you test Helm charts before deploying?
 * A2: Use helm template to render manifests locally.
 *     Use helm lint to check for issues.
 *     Use helm install --dry-run for validation.
 */

/**
 * LEARNING:
 * - Helm packages K8s resources
 * - Values enable configuration
 * - Templates provide flexibility
 * - Charts are versioned and reusable
 *
 * ONE LINER:
 * "Helm: Package, version, deploy your test infrastructure."
 */

export { HelmManager, CHART_YAML, VALUES_YAML };
