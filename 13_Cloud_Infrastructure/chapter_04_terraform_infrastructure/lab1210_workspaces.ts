/**
 * Lab 1210: Terraform Workspaces
 *
 * CONCEPT:
 * Workspaces allow you to manage multiple distinct sets of infrastructure
 * resources with the same configuration. Each workspace has its own state
 * file, enabling environment isolation (dev, staging, prod).
 *
 * BULLET POINTS:
 * - Workspace basics
 * - Creating and switching workspaces
 * - Workspace-specific variables
 * - State isolation
 * - Workspaces vs directories
 *
 * EXAMPLES:
 * - Dev/staging/prod environments
 * - Feature branch infrastructure
 * - Multi-tenant deployments
 */

// ============================================
// 1. Workspace Commands
// ============================================

interface WorkspaceCommand {
  command: string;
  description: string;
}

const WORKSPACE_COMMANDS: WorkspaceCommand[] = [
  { command: 'terraform workspace list', description: 'List all workspaces' },
  { command: 'terraform workspace show', description: 'Show current workspace' },
  { command: 'terraform workspace new dev', description: 'Create new workspace' },
  { command: 'terraform workspace select prod', description: 'Switch workspace' },
  { command: 'terraform workspace delete staging', description: 'Delete workspace' },
];

// ============================================
// 2. Workspace-Aware Configuration
// ============================================

const WORKSPACE_CONFIG_TF = `
# Using terraform.workspace in configuration

locals {
  # Environment-specific settings
  environment_config = {
    default = {
      instance_type  = "t3.micro"
      instance_count = 1
      enable_monitoring = false
    }
    dev = {
      instance_type  = "t3.small"
      instance_count = 2
      enable_monitoring = false
    }
    staging = {
      instance_type  = "t3.medium"
      instance_count = 3
      enable_monitoring = true
    }
    prod = {
      instance_type  = "t3.large"
      instance_count = 5
      enable_monitoring = true
    }
  }

  # Get config for current workspace
  config = local.environment_config[terraform.workspace]
}

resource "aws_instance" "test_runner" {
  count = local.config.instance_count

  ami           = data.aws_ami.ubuntu.id
  instance_type = local.config.instance_type

  tags = {
    Name        = "test-runner-\${terraform.workspace}-\${count.index + 1}"
    Environment = terraform.workspace
  }
}

# Conditional resources based on workspace
resource "aws_cloudwatch_metric_alarm" "cpu_alarm" {
  count = local.config.enable_monitoring ? local.config.instance_count : 0

  alarm_name          = "cpu-alarm-\${terraform.workspace}-\${count.index}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EC2"
  period              = 300
  statistic           = "Average"
  threshold           = 80

  dimensions = {
    InstanceId = aws_instance.test_runner[count.index].id
  }
}
`;

// ============================================
// 3. Workspace-Specific Variables
// ============================================

const WORKSPACE_TFVARS = `
# terraform.tfvars - Default values
# dev.tfvars - Dev-specific values
# staging.tfvars - Staging-specific values
# prod.tfvars - Prod-specific values

# Usage:
# terraform workspace select dev
# terraform apply -var-file=\${terraform.workspace}.tfvars
`;

const WORKSPACE_BACKEND_TF = `
# Workspace-aware backend configuration
terraform {
  backend "s3" {
    bucket = "terraform-state-bucket"
    key    = "test-infra/terraform.tfstate"
    region = "us-east-1"

    # Each workspace gets its own state file:
    # test-infra/env:/dev/terraform.tfstate
    # test-infra/env:/staging/terraform.tfstate
    # test-infra/env:/prod/terraform.tfstate

    workspace_key_prefix = "env:"
  }
}
`;

// ============================================
// 4. Workspace Manager
// ============================================

class WorkspaceManager {
  // List workspaces
  listCommand(): string {
    return 'terraform workspace list';
  }

  // Show current workspace
  showCommand(): string {
    return 'terraform workspace show';
  }

  // Create workspace
  createCommand(name: string): string {
    return `terraform workspace new ${name}`;
  }

  // Select workspace
  selectCommand(name: string): string {
    return `terraform workspace select ${name}`;
  }

  // Delete workspace
  deleteCommand(name: string): string {
    return `terraform workspace delete ${name}`;
  }

  // Apply with workspace-specific vars
  applyCommand(workspace: string): string {
    return `terraform workspace select ${workspace} && terraform apply -var-file=${workspace}.tfvars`;
  }
}

// ============================================
// 5. Workspaces vs Directories
// ============================================

const COMPARISON = {
  workspaces: {
    pros: [
      'Single codebase',
      'Easy to switch',
      'Shared modules',
      'Less duplication',
    ],
    cons: [
      'Same provider versions',
      'Risk of applying to wrong env',
      'Limited isolation',
    ],
    useCase: 'Similar environments with minor differences',
  },
  directories: {
    pros: [
      'Complete isolation',
      'Different provider versions',
      'Clear separation',
      'Independent deployments',
    ],
    cons: [
      'Code duplication',
      'Harder to maintain',
      'More files to manage',
    ],
    useCase: 'Significantly different environments',
  },
};

// ============================================
// 6. Example Usage
// ============================================

function exampleWorkspaces(): void {
  console.log('='.repeat(50));
  console.log('🔀 TERRAFORM WORKSPACES');
  console.log('='.repeat(50));

  // Commands
  console.log('\n1️⃣ Workspace Commands:\n');
  const manager = new WorkspaceManager();
  console.log(`   List: ${manager.listCommand()}`);
  console.log(`   Create: ${manager.createCommand('dev')}`);
  console.log(`   Select: ${manager.selectCommand('prod')}`);

  // Using workspace
  console.log('\n2️⃣ Using terraform.workspace:\n');
  console.log('   instance_type = local.config[terraform.workspace].instance_type');
  console.log('   Name = "runner-${terraform.workspace}"');

  // State isolation
  console.log('\n3️⃣ State Isolation:\n');
  console.log('   default → terraform.tfstate');
  console.log('   dev     → env:/dev/terraform.tfstate');
  console.log('   prod    → env:/prod/terraform.tfstate');

  // Comparison
  console.log('\n4️⃣ Workspaces vs Directories:\n');
  console.log('   Workspaces: Same code, different state');
  console.log('   Directories: Different code, different state');
}

// Run example
exampleWorkspaces();

/**
 * EXERCISE:
 * 1. Create dev, staging, prod workspaces
 * 2. Configure workspace-specific variables
 * 3. Use terraform.workspace in resources
 * 4. Apply to different workspaces
 * 5. Compare state files
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use workspaces vs separate directories?
 * A1: Workspaces: Similar environments (dev/staging/prod).
 *     Directories: Different architectures or providers.
 *     Workspaces share code, directories are isolated.
 *
 * Q2: How do you prevent applying to wrong workspace?
 * A2: Use terraform workspace show before apply.
 *     Add workspace name to resource tags.
 *     Use CI/CD with explicit workspace selection.
 */

/**
 * LEARNING:
 * - Workspaces provide state isolation
 * - terraform.workspace returns current workspace name
 * - Each workspace has separate state file
 * - Use for similar environments with minor differences
 *
 * ONE LINER:
 * "Workspaces: One config, multiple environments."
 */

export { WorkspaceManager, WORKSPACE_COMMANDS, COMPARISON };
