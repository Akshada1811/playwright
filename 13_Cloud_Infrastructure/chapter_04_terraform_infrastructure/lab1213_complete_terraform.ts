/**
 * Lab 1213: Complete Terraform Test Infrastructure
 *
 * CONCEPT:
 * This lab brings together all Terraform concepts into a complete,
 * production-ready test infrastructure. It includes VPC, EC2 runners,
 * S3 for artifacts, and full CI/CD integration.
 *
 * BULLET POINTS:
 * - Complete infrastructure architecture
 * - Module composition
 * - CI/CD pipeline
 * - Monitoring and logging
 * - Best practices checklist
 *
 * EXAMPLES:
 * - Full Playwright test infrastructure
 * - Multi-environment setup
 * - Production-ready configuration
 */

// ============================================
// 1. Complete Infrastructure Framework
// ============================================

interface TerraformConfig {
  projectName: string;
  environment: string;
  region: string;
  vpcCidr: string;
  runnerCount: number;
  instanceType: string;
}

class TerraformTestFramework {
  private config: TerraformConfig;

  constructor(config: TerraformConfig) {
    this.config = config;
  }

  // Generate complete main.tf
  generateMainTf(): string {
    return `
# main.tf - Complete Test Infrastructure

terraform {
  required_version = ">= 1.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    bucket         = "${this.config.projectName}-terraform-state"
    key            = "${this.config.environment}/terraform.tfstate"
    region         = "${this.config.region}"
    encrypt        = true
    dynamodb_table = "${this.config.projectName}-terraform-lock"
  }
}

provider "aws" {
  region = "${this.config.region}"

  default_tags {
    tags = {
      Project     = "${this.config.projectName}"
      Environment = "${this.config.environment}"
      ManagedBy   = "terraform"
    }
  }
}

# VPC Module
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.0.0"

  name = "${this.config.projectName}-vpc"
  cidr = "${this.config.vpcCidr}"

  azs             = ["\${var.region}a", "\${var.region}b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = var.environment != "prod"
}

# Test Runner Module
module "test_runners" {
  source = "./modules/test-runner"

  name_prefix    = "${this.config.projectName}"
  instance_count = ${this.config.runnerCount}
  instance_type  = "${this.config.instanceType}"
  vpc_id         = module.vpc.vpc_id
  subnet_ids     = module.vpc.private_subnets

  tags = {
    Role = "playwright-runner"
  }
}

# S3 Bucket for Test Artifacts
resource "aws_s3_bucket" "artifacts" {
  bucket = "${this.config.projectName}-test-artifacts-\${var.environment}"
}

resource "aws_s3_bucket_lifecycle_configuration" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id

  rule {
    id     = "cleanup"
    status = "Enabled"

    expiration {
      days = 30
    }
  }
}
`;
  }

  // Generate outputs
  generateOutputsTf(): string {
    return `
# outputs.tf

output "vpc_id" {
  description = "VPC ID"
  value       = module.vpc.vpc_id
}

output "runner_ips" {
  description = "Test runner private IPs"
  value       = module.test_runners.private_ips
}

output "artifacts_bucket" {
  description = "S3 bucket for test artifacts"
  value       = aws_s3_bucket.artifacts.bucket
}

output "artifacts_bucket_arn" {
  description = "S3 bucket ARN"
  value       = aws_s3_bucket.artifacts.arn
}
`;
  }
}

// ============================================
// 2. Terraform Checklist
// ============================================

const TERRAFORM_CHECKLIST = {
  configuration: [
    '✅ Required providers with version constraints',
    '✅ Remote state with locking',
    '✅ Variables with validation',
    '✅ Outputs for important values',
  ],
  security: [
    '✅ State encryption enabled',
    '✅ OIDC for CI/CD authentication',
    '✅ Least privilege IAM roles',
    '✅ Security groups with minimal access',
  ],
  organization: [
    '✅ Modules for reusable components',
    '✅ Workspaces for environments',
    '✅ Consistent naming conventions',
    '✅ Documentation in README',
  ],
  cicd: [
    '✅ Plan on pull request',
    '✅ Apply on merge to main',
    '✅ Environment protection rules',
    '✅ Automated testing',
  ],
  operations: [
    '✅ Lifecycle rules for resources',
    '✅ Tagging strategy',
    '✅ Cost monitoring',
    '✅ Backup and recovery plan',
  ],
};

// ============================================
// 3. Project Structure
// ============================================

const PROJECT_STRUCTURE = `
terraform/
├── environments/
│   ├── dev/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── terraform.tfvars
│   ├── staging/
│   └── prod/
├── modules/
│   ├── test-runner/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── artifacts/
├── .github/
│   └── workflows/
│       └── terraform.yml
├── .tflint.hcl
└── README.md
`;

// ============================================
// 4. Example Usage
// ============================================

function exampleCompleteTerraform(): void {
  console.log('='.repeat(50));
  console.log('🏗️ COMPLETE TERRAFORM INFRASTRUCTURE');
  console.log('='.repeat(50));

  // Create framework
  const config: TerraformConfig = {
    projectName: 'playwright-tests',
    environment: 'dev',
    region: 'us-east-1',
    vpcCidr: '10.0.0.0/16',
    runnerCount: 3,
    instanceType: 't3.medium',
  };

  const framework = new TerraformTestFramework(config);

  // Show configuration
  console.log('\n1️⃣ Configuration:\n');
  console.log(`   Project: ${config.projectName}`);
  console.log(`   Environment: ${config.environment}`);
  console.log(`   Runners: ${config.runnerCount} x ${config.instanceType}`);

  // Show structure
  console.log('\n2️⃣ Project Structure:\n');
  console.log('   environments/ - Per-environment configs');
  console.log('   modules/      - Reusable modules');
  console.log('   .github/      - CI/CD workflows');

  // Show checklist
  console.log('\n3️⃣ Checklist:\n');
  Object.entries(TERRAFORM_CHECKLIST).forEach(([category, items]) => {
    console.log(`   ${category.toUpperCase()}:`);
    items.slice(0, 2).forEach(item => console.log(`     ${item}`));
  });

  // Commands
  console.log('\n4️⃣ Deployment Commands:\n');
  console.log('   terraform init');
  console.log('   terraform workspace select dev');
  console.log('   terraform plan -out=plan.out');
  console.log('   terraform apply plan.out');
}

// Run example
exampleCompleteTerraform();

/**
 * EXERCISE:
 * 1. Create complete infrastructure
 * 2. Set up modules
 * 3. Configure CI/CD pipeline
 * 4. Deploy to multiple environments
 * 5. Verify with tests
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you manage multiple environments?
 * A1: Use workspaces for similar environments.
 *     Use separate directories for different architectures.
 *     Use tfvars files for environment-specific values.
 *
 * Q2: What's the recommended project structure?
 * A2: environments/ for per-environment configs.
 *     modules/ for reusable components.
 *     Separate state per environment.
 *     CI/CD workflows in .github/.
 */

/**
 * LEARNING:
 * - Complete infrastructure requires multiple components
 * - Modules enable code reuse
 * - CI/CD automates deployment
 * - Checklists ensure nothing is missed
 *
 * ONE LINER:
 * "Terraform: Your entire test infrastructure, in code."
 */

export { TerraformTestFramework, TERRAFORM_CHECKLIST, PROJECT_STRUCTURE };
