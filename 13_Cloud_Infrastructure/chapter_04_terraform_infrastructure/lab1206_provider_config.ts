/**
 * Lab 1206: Terraform Provider Configuration
 *
 * CONCEPT:
 * Providers are plugins that Terraform uses to interact with cloud platforms
 * and services. Each provider offers resources and data sources for managing
 * infrastructure components like AWS, Azure, GCP, and Kubernetes.
 *
 * BULLET POINTS:
 * - Provider blocks and versions
 * - Authentication methods
 * - Multiple provider instances
 * - Provider aliases
 * - Required providers
 *
 * EXAMPLES:
 * - AWS provider for EC2
 * - Kubernetes provider for K8s
 * - Multi-region deployments
 */

// ============================================
// 1. AWS Provider Configuration
// ============================================

const AWS_PROVIDER_TF = `
# AWS Provider Configuration

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Default AWS provider
provider "aws" {
  region = var.aws_region

  # Authentication options (choose one):
  # 1. Environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
  # 2. Shared credentials file (~/.aws/credentials)
  # 3. IAM role (for EC2/ECS)
  # 4. Explicit credentials (not recommended)

  default_tags {
    tags = {
      Environment = var.environment
      Project     = "test-automation"
      ManagedBy   = "terraform"
    }
  }
}

# AWS provider for different region (alias)
provider "aws" {
  alias  = "us_west"
  region = "us-west-2"
}

# Use aliased provider
resource "aws_s3_bucket" "west_bucket" {
  provider = aws.us_west
  bucket   = "test-results-west"
}
`;

// ============================================
// 2. Kubernetes Provider Configuration
// ============================================

const K8S_PROVIDER_TF = `
# Kubernetes Provider Configuration

terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.23"
    }
  }
}

# Kubernetes provider using kubeconfig
provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = var.k8s_context
}

# Kubernetes provider for EKS
provider "kubernetes" {
  alias = "eks"

  host                   = data.aws_eks_cluster.cluster.endpoint
  cluster_ca_certificate = base64decode(data.aws_eks_cluster.cluster.certificate_authority[0].data)

  exec {
    api_version = "client.authentication.k8s.io/v1beta1"
    command     = "aws"
    args        = ["eks", "get-token", "--cluster-name", var.cluster_name]
  }
}
`;

// ============================================
// 3. Azure Provider Configuration
// ============================================

const AZURE_PROVIDER_TF = `
# Azure Provider Configuration

terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}

  # Authentication options:
  # 1. Azure CLI (az login)
  # 2. Service Principal
  # 3. Managed Identity

  # Service Principal authentication
  # subscription_id = var.subscription_id
  # client_id       = var.client_id
  # client_secret   = var.client_secret
  # tenant_id       = var.tenant_id
}
`;

// ============================================
// 4. Provider Configuration Manager
// ============================================

interface ProviderConfig {
  name: string;
  source: string;
  version: string;
  alias?: string;
  config: Record<string, any>;
}

class ProviderConfigManager {
  private providers: ProviderConfig[] = [];

  addProvider(config: ProviderConfig): void {
    this.providers.push(config);
  }

  // Generate required_providers block
  generateRequiredProviders(): string {
    const providers = this.providers.map(p => `
    ${p.name} = {
      source  = "${p.source}"
      version = "${p.version}"
    }`).join('\n');

    return `
terraform {
  required_providers {${providers}
  }
}`;
  }

  // Generate provider block
  generateProviderBlock(config: ProviderConfig): string {
    const alias = config.alias ? `\n  alias = "${config.alias}"` : '';
    const configLines = Object.entries(config.config)
      .map(([k, v]) => `  ${k} = ${typeof v === 'string' ? `"${v}"` : v}`)
      .join('\n');

    return `
provider "${config.name}" {${alias}
${configLines}
}`;
  }
}

// ============================================
// 5. Authentication Best Practices
// ============================================

const AUTH_BEST_PRACTICES = {
  aws: [
    'Use IAM roles for EC2/ECS (no credentials needed)',
    'Use OIDC for GitHub Actions',
    'Never hardcode credentials in .tf files',
    'Use AWS_PROFILE for local development',
  ],
  azure: [
    'Use Managed Identity for Azure resources',
    'Use Service Principal for CI/CD',
    'Store credentials in Azure Key Vault',
    'Use az login for local development',
  ],
  kubernetes: [
    'Use kubeconfig for local development',
    'Use service account tokens for CI/CD',
    'Use exec plugin for cloud-managed clusters',
    'Rotate credentials regularly',
  ],
};

// ============================================
// 6. Example Usage
// ============================================

function exampleProviderConfig(): void {
  console.log('='.repeat(50));
  console.log('🔌 TERRAFORM PROVIDER CONFIGURATION');
  console.log('='.repeat(50));

  // Provider types
  console.log('\n1️⃣ Common Providers:\n');
  console.log('   aws       - Amazon Web Services');
  console.log('   azurerm   - Microsoft Azure');
  console.log('   google    - Google Cloud Platform');
  console.log('   kubernetes - Kubernetes clusters');

  // Manager example
  console.log('\n2️⃣ Provider Configuration:\n');
  const manager = new ProviderConfigManager();
  manager.addProvider({
    name: 'aws',
    source: 'hashicorp/aws',
    version: '~> 5.0',
    config: { region: 'us-east-1' },
  });
  console.log('   Provider: aws');
  console.log('   Source: hashicorp/aws');
  console.log('   Version: ~> 5.0');

  // Auth best practices
  console.log('\n3️⃣ Authentication Best Practices:\n');
  AUTH_BEST_PRACTICES.aws.slice(0, 2).forEach(practice => {
    console.log(`   • ${practice}`);
  });

  // Multi-region
  console.log('\n4️⃣ Multi-Region with Aliases:\n');
  console.log('   provider "aws" { region = "us-east-1" }');
  console.log('   provider "aws" { alias = "west", region = "us-west-2" }');
}

// Run example
exampleProviderConfig();

/**
 * EXERCISE:
 * 1. Configure AWS provider with default tags
 * 2. Set up Kubernetes provider for EKS
 * 3. Create multi-region configuration
 * 4. Implement secure authentication
 * 5. Use provider aliases
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you use multiple AWS regions in Terraform?
 * A1: Use provider aliases:
 *     provider "aws" { alias = "west", region = "us-west-2" }
 *     Then reference: provider = aws.west
 *
 * Q2: What's the best way to authenticate in CI/CD?
 * A2: Use OIDC for GitHub Actions (no long-lived credentials).
 *     Use Managed Identity for Azure DevOps.
 *     Use IAM roles for AWS CodeBuild.
 */

/**
 * LEARNING:
 * - Providers connect Terraform to cloud platforms
 * - Version constraints ensure compatibility
 * - Aliases enable multi-region deployments
 * - Secure authentication is critical
 *
 * ONE LINER:
 * "Providers: Terraform's bridge to the cloud."
 */

export { ProviderConfigManager, AUTH_BEST_PRACTICES, AWS_PROVIDER_TF };
