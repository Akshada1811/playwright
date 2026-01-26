/**
 * Lab 1208: Terraform State Management
 *
 * CONCEPT:
 * Terraform state is a critical component that maps real-world resources
 * to your configuration. State enables Terraform to know what exists
 * and what changes need to be made.
 *
 * BULLET POINTS:
 * - Local vs remote state
 * - State locking
 * - State backends (S3, Azure Blob, GCS)
 * - State commands
 * - State security
 *
 * EXAMPLES:
 * - S3 backend with DynamoDB locking
 * - Azure Blob storage backend
 * - State migration
 */

// ============================================
// 1. Remote State Backend - S3
// ============================================

const S3_BACKEND_TF = `
# S3 Backend Configuration
terraform {
  backend "s3" {
    bucket         = "test-automation-terraform-state"
    key            = "test-infra/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true

    # DynamoDB table for state locking
    dynamodb_table = "terraform-state-lock"

    # Optional: Use specific profile
    # profile = "terraform"
  }
}

# Create the S3 bucket and DynamoDB table first
# (usually done manually or with a separate Terraform config)
`;

const S3_BACKEND_RESOURCES_TF = `
# Resources for S3 backend (run separately)
resource "aws_s3_bucket" "terraform_state" {
  bucket = "test-automation-terraform-state"

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_versioning" "terraform_state" {
  bucket = aws_s3_bucket.terraform_state.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "terraform_state" {
  bucket = aws_s3_bucket.terraform_state.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "aws:kms"
    }
  }
}

resource "aws_dynamodb_table" "terraform_lock" {
  name         = "terraform-state-lock"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "LockID"

  attribute {
    name = "LockID"
    type = "S"
  }
}
`;

// ============================================
// 2. Azure Blob Backend
// ============================================

const AZURE_BACKEND_TF = `
# Azure Blob Backend Configuration
terraform {
  backend "azurerm" {
    resource_group_name  = "terraform-state-rg"
    storage_account_name = "tfstateaccount"
    container_name       = "tfstate"
    key                  = "test-infra.tfstate"

    # Use Azure AD authentication
    use_azuread_auth = true
  }
}
`;

// ============================================
// 3. State Commands
// ============================================

interface StateCommand {
  command: string;
  description: string;
  example: string;
  warning?: string;
}

const STATE_COMMANDS: StateCommand[] = [
  {
    command: 'terraform state list',
    description: 'List all resources in state',
    example: 'terraform state list',
  },
  {
    command: 'terraform state show',
    description: 'Show details of a resource',
    example: 'terraform state show aws_instance.test_runner',
  },
  {
    command: 'terraform state mv',
    description: 'Move/rename resource in state',
    example: 'terraform state mv aws_instance.old aws_instance.new',
    warning: 'Can cause issues if not careful',
  },
  {
    command: 'terraform state rm',
    description: 'Remove resource from state',
    example: 'terraform state rm aws_instance.test_runner',
    warning: 'Resource will not be destroyed, just unmanaged',
  },
  {
    command: 'terraform state pull',
    description: 'Download remote state',
    example: 'terraform state pull > state.json',
  },
  {
    command: 'terraform state push',
    description: 'Upload state to remote',
    example: 'terraform state push state.json',
    warning: 'Dangerous - can overwrite state',
  },
  {
    command: 'terraform import',
    description: 'Import existing resource into state',
    example: 'terraform import aws_instance.test_runner i-1234567890abcdef0',
  },
];

// ============================================
// 4. State Manager
// ============================================

class StateManager {
  // List resources
  listCommand(filter?: string): string {
    const filterArg = filter ? ` | grep ${filter}` : '';
    return `terraform state list${filterArg}`;
  }

  // Show resource
  showCommand(resourceAddress: string): string {
    return `terraform state show ${resourceAddress}`;
  }

  // Move resource
  moveCommand(source: string, destination: string): string {
    return `terraform state mv ${source} ${destination}`;
  }

  // Remove from state
  removeCommand(resourceAddress: string): string {
    return `terraform state rm ${resourceAddress}`;
  }

  // Import resource
  importCommand(resourceAddress: string, resourceId: string): string {
    return `terraform import ${resourceAddress} ${resourceId}`;
  }

  // Backup state
  backupCommand(filename: string = 'state-backup.json'): string {
    return `terraform state pull > ${filename}`;
  }
}

// ============================================
// 5. State Best Practices
// ============================================

const STATE_BEST_PRACTICES = [
  'Always use remote state for team collaboration',
  'Enable state locking to prevent concurrent modifications',
  'Enable encryption for state files (contains sensitive data)',
  'Enable versioning for state bucket (recovery)',
  'Use separate state files per environment',
  'Never edit state files manually',
  'Backup state before dangerous operations',
  'Use terraform state mv instead of manual edits',
];

// ============================================
// 6. Example Usage
// ============================================

function exampleStateManagement(): void {
  console.log('='.repeat(50));
  console.log('📦 TERRAFORM STATE MANAGEMENT');
  console.log('='.repeat(50));

  // State purpose
  console.log('\n1️⃣ What is State?\n');
  console.log('   • Maps config to real resources');
  console.log('   • Tracks resource metadata');
  console.log('   • Enables plan/apply workflow');

  // Backends
  console.log('\n2️⃣ Remote Backends:\n');
  console.log('   S3 + DynamoDB (AWS)');
  console.log('   Azure Blob Storage');
  console.log('   Google Cloud Storage');
  console.log('   Terraform Cloud');

  // Commands
  console.log('\n3️⃣ State Commands:\n');
  const manager = new StateManager();
  console.log(`   List: ${manager.listCommand()}`);
  console.log(`   Show: ${manager.showCommand('aws_instance.test_runner')}`);
  console.log(`   Import: ${manager.importCommand('aws_instance.runner', 'i-123')}`);

  // Best practices
  console.log('\n4️⃣ Best Practices:\n');
  STATE_BEST_PRACTICES.slice(0, 3).forEach(practice => {
    console.log(`   • ${practice}`);
  });
}

// Run example
exampleStateManagement();

/**
 * EXERCISE:
 * 1. Configure S3 backend with locking
 * 2. List and inspect state
 * 3. Import existing resource
 * 4. Move resource in state
 * 5. Backup and restore state
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: Why is state locking important?
 * A1: Prevents concurrent modifications.
 *     Multiple terraform apply at same time can corrupt state.
 *     DynamoDB provides locking for S3 backend.
 *
 * Q2: How do you import existing resources?
 * A2: 1. Write resource block in .tf file
 *     2. Run terraform import <address> <id>
 *     3. Run terraform plan to verify
 *     4. Adjust config to match imported resource
 */

/**
 * LEARNING:
 * - State maps configuration to real resources
 * - Remote state enables team collaboration
 * - State locking prevents corruption
 * - State commands manage resource tracking
 *
 * ONE LINER:
 * "State: Terraform's memory of your infrastructure."
 */

export { StateManager, STATE_COMMANDS, S3_BACKEND_TF };
