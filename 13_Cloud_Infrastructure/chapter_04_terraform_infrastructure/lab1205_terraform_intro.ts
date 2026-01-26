/**
 * Lab 1205: Introduction to Terraform for Test Infrastructure
 *
 * CONCEPT:
 * Terraform is an Infrastructure as Code (IaC) tool that enables you to
 * define, provision, and manage cloud infrastructure declaratively.
 * For test automation, Terraform creates reproducible test environments.
 *
 * BULLET POINTS:
 * - Infrastructure as Code (IaC)
 * - Declarative configuration
 * - State management
 * - Plan and apply workflow
 * - Multi-cloud support
 *
 * EXAMPLES:
 * - Provision test environments
 * - Create CI/CD infrastructure
 * - Manage cloud test grids
 */

// ============================================
// 1. Terraform Basics
// ============================================

const TERRAFORM_WORKFLOW = `
┌─────────────────────────────────────────────────────────┐
│                 TERRAFORM WORKFLOW                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│   1. Write    →  Define infrastructure in .tf files     │
│                                                          │
│   2. Init     →  terraform init (download providers)    │
│                                                          │
│   3. Plan     →  terraform plan (preview changes)       │
│                                                          │
│   4. Apply    →  terraform apply (create resources)     │
│                                                          │
│   5. Destroy  →  terraform destroy (cleanup)            │
│                                                          │
└─────────────────────────────────────────────────────────┘
`;

// ============================================
// 2. Basic Terraform Configuration
// ============================================

const MAIN_TF = `
# main.tf - Test infrastructure configuration

terraform {
  required_version = ">= 1.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Remote state storage
  backend "s3" {
    bucket = "test-automation-terraform-state"
    key    = "test-infra/terraform.tfstate"
    region = "us-east-1"
  }
}

# Provider configuration
provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Environment = var.environment
      Project     = "test-automation"
      ManagedBy   = "terraform"
    }
  }
}
`;

const VARIABLES_TF = `
# variables.tf - Input variables

variable "aws_region" {
  description = "AWS region for resources"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "instance_type" {
  description = "EC2 instance type for test runners"
  type        = string
  default     = "t3.medium"
}

variable "runner_count" {
  description = "Number of test runner instances"
  type        = number
  default     = 2
}
`;

const OUTPUTS_TF = `
# outputs.tf - Output values

output "test_runner_ips" {
  description = "IP addresses of test runner instances"
  value       = aws_instance.test_runner[*].public_ip
}

output "test_runner_dns" {
  description = "DNS names of test runner instances"
  value       = aws_instance.test_runner[*].public_dns
}

output "vpc_id" {
  description = "VPC ID for test infrastructure"
  value       = aws_vpc.test_vpc.id
}
`;

// ============================================
// 3. Terraform Commands
// ============================================

interface TerraformCommand {
  command: string;
  description: string;
  example: string;
}

const TERRAFORM_COMMANDS: TerraformCommand[] = [
  {
    command: 'terraform init',
    description: 'Initialize working directory',
    example: 'terraform init -backend-config=backend.hcl',
  },
  {
    command: 'terraform plan',
    description: 'Preview changes',
    example: 'terraform plan -var-file=dev.tfvars -out=plan.out',
  },
  {
    command: 'terraform apply',
    description: 'Apply changes',
    example: 'terraform apply plan.out',
  },
  {
    command: 'terraform destroy',
    description: 'Destroy infrastructure',
    example: 'terraform destroy -auto-approve',
  },
  {
    command: 'terraform fmt',
    description: 'Format configuration files',
    example: 'terraform fmt -recursive',
  },
  {
    command: 'terraform validate',
    description: 'Validate configuration',
    example: 'terraform validate',
  },
];

// ============================================
// 4. Terraform Manager
// ============================================

class TerraformManager {
  private workingDir: string;

  constructor(workingDir: string = './terraform') {
    this.workingDir = workingDir;
  }

  // Initialize
  initCommand(backendConfig?: string): string {
    const backend = backendConfig ? `-backend-config=${backendConfig}` : '';
    return `cd ${this.workingDir} && terraform init ${backend}`;
  }

  // Plan
  planCommand(varFile?: string, outFile?: string): string {
    const vars = varFile ? `-var-file=${varFile}` : '';
    const out = outFile ? `-out=${outFile}` : '';
    return `cd ${this.workingDir} && terraform plan ${vars} ${out}`;
  }

  // Apply
  applyCommand(planFile?: string, autoApprove: boolean = false): string {
    const plan = planFile || '';
    const approve = autoApprove ? '-auto-approve' : '';
    return `cd ${this.workingDir} && terraform apply ${approve} ${plan}`;
  }

  // Destroy
  destroyCommand(autoApprove: boolean = false): string {
    const approve = autoApprove ? '-auto-approve' : '';
    return `cd ${this.workingDir} && terraform destroy ${approve}`;
  }

  // Output
  outputCommand(name?: string): string {
    const output = name ? name : '';
    return `cd ${this.workingDir} && terraform output ${output}`;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleTerraformIntro(): void {
  console.log('='.repeat(50));
  console.log('🏗️ TERRAFORM FOR TEST INFRASTRUCTURE');
  console.log('='.repeat(50));

  // Workflow
  console.log('\n1️⃣ Terraform Workflow:\n');
  console.log('   Write → Init → Plan → Apply → Destroy');

  // Commands
  console.log('\n2️⃣ Key Commands:\n');
  TERRAFORM_COMMANDS.slice(0, 4).forEach(cmd => {
    console.log(`   ${cmd.command}: ${cmd.description}`);
  });

  // Manager
  console.log('\n3️⃣ Example Commands:\n');
  const manager = new TerraformManager();
  console.log(`   ${manager.initCommand()}`);
  console.log(`   ${manager.planCommand('dev.tfvars', 'plan.out')}`);
  console.log(`   ${manager.applyCommand('plan.out')}`);

  // Benefits
  console.log('\n4️⃣ Benefits for Testing:\n');
  console.log('   • Reproducible environments');
  console.log('   • Version-controlled infrastructure');
  console.log('   • Easy cleanup after tests');
  console.log('   • Multi-cloud support');
}

// Run example
exampleTerraformIntro();

/**
 * EXERCISE:
 * 1. Install Terraform CLI
 * 2. Create basic configuration files
 * 3. Initialize and plan
 * 4. Apply configuration
 * 5. Destroy resources
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What is the difference between terraform plan and apply?
 * A1: Plan shows what changes will be made without making them.
 *     Apply actually creates/modifies/destroys resources.
 *     Always plan before apply to review changes.
 *
 * Q2: Why use Terraform for test infrastructure?
 * A2: Reproducible environments across teams.
 *     Version control for infrastructure.
 *     Easy cleanup after test runs.
 *     Consistent environments across CI/CD.
 */

/**
 * LEARNING:
 * - Terraform enables Infrastructure as Code
 * - Declarative configuration describes desired state
 * - Plan/Apply workflow prevents mistakes
 * - State tracks real infrastructure
 *
 * ONE LINER:
 * "Terraform: Your test infrastructure, defined in code."
 */

export { TerraformManager, TERRAFORM_COMMANDS, MAIN_TF };
