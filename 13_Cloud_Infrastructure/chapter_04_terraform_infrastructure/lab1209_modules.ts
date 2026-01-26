/**
 * Lab 1209: Terraform Modules
 *
 * CONCEPT:
 * Modules are containers for multiple resources that are used together.
 * They enable code reuse, organization, and encapsulation. Modules can
 * be local, from registries, or from Git repositories.
 *
 * BULLET POINTS:
 * - Module structure
 * - Input variables and outputs
 * - Module sources
 * - Module versioning
 * - Module composition
 *
 * EXAMPLES:
 * - Test runner module
 * - VPC module
 * - Reusable infrastructure patterns
 */

// ============================================
// 1. Module Structure
// ============================================

const MODULE_STRUCTURE = `
modules/
└── test-runner/
    ├── main.tf          # Main resources
    ├── variables.tf     # Input variables
    ├── outputs.tf       # Output values
    ├── versions.tf      # Provider requirements
    └── README.md        # Documentation
`;

// ============================================
// 2. Test Runner Module
// ============================================

const MODULE_MAIN_TF = `
# modules/test-runner/main.tf

resource "aws_instance" "runner" {
  count = var.instance_count

  ami           = var.ami_id
  instance_type = var.instance_type
  subnet_id     = var.subnet_id

  vpc_security_group_ids = [aws_security_group.runner.id]

  user_data = templatefile("\${path.module}/scripts/setup.sh", {
    node_version = var.node_version
    playwright_version = var.playwright_version
  })

  tags = merge(var.tags, {
    Name = "\${var.name_prefix}-runner-\${count.index + 1}"
  })
}

resource "aws_security_group" "runner" {
  name_prefix = "\${var.name_prefix}-runner-"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = var.allowed_ssh_cidrs
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
`;

const MODULE_VARIABLES_TF = `
# modules/test-runner/variables.tf

variable "name_prefix" {
  description = "Prefix for resource names"
  type        = string
}

variable "instance_count" {
  description = "Number of test runner instances"
  type        = number
  default     = 1
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.medium"
}

variable "ami_id" {
  description = "AMI ID for instances"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "subnet_id" {
  description = "Subnet ID for instances"
  type        = string
}

variable "node_version" {
  description = "Node.js version"
  type        = string
  default     = "20"
}

variable "playwright_version" {
  description = "Playwright version"
  type        = string
  default     = "1.40.0"
}

variable "allowed_ssh_cidrs" {
  description = "CIDR blocks allowed for SSH"
  type        = list(string)
  default     = []
}

variable "tags" {
  description = "Tags to apply to resources"
  type        = map(string)
  default     = {}
}
`;

const MODULE_OUTPUTS_TF = `
# modules/test-runner/outputs.tf

output "instance_ids" {
  description = "IDs of test runner instances"
  value       = aws_instance.runner[*].id
}

output "public_ips" {
  description = "Public IPs of test runner instances"
  value       = aws_instance.runner[*].public_ip
}

output "private_ips" {
  description = "Private IPs of test runner instances"
  value       = aws_instance.runner[*].private_ip
}

output "security_group_id" {
  description = "Security group ID"
  value       = aws_security_group.runner.id
}
`;

// ============================================
// 3. Using Modules
// ============================================

const USING_MODULE_TF = `
# main.tf - Using the test-runner module

# Local module
module "test_runners_dev" {
  source = "./modules/test-runner"

  name_prefix    = "dev"
  instance_count = 2
  instance_type  = "t3.small"
  ami_id         = data.aws_ami.ubuntu.id
  vpc_id         = aws_vpc.main.id
  subnet_id      = aws_subnet.private.id

  tags = {
    Environment = "dev"
  }
}

# Registry module
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.0.0"

  name = "test-vpc"
  cidr = "10.0.0.0/16"

  azs             = ["us-east-1a", "us-east-1b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]
}

# Git module
module "custom_module" {
  source = "git::https://github.com/org/terraform-modules.git//test-runner?ref=v1.0.0"

  # ... variables
}

# Access module outputs
output "runner_ips" {
  value = module.test_runners_dev.public_ips
}
`;

// ============================================
// 4. Module Manager
// ============================================

interface ModuleConfig {
  name: string;
  source: string;
  version?: string;
  variables: Record<string, any>;
}

class ModuleManager {
  // Generate module block
  generateModuleBlock(config: ModuleConfig): string {
    const versionLine = config.version ? `\n  version = "${config.version}"` : '';
    const variables = Object.entries(config.variables)
      .map(([k, v]) => `  ${k} = ${typeof v === 'string' ? `"${v}"` : v}`)
      .join('\n');

    return `
module "${config.name}" {
  source = "${config.source}"${versionLine}

${variables}
}`;
  }

  // Get module output reference
  getOutputReference(moduleName: string, outputName: string): string {
    return `module.${moduleName}.${outputName}`;
  }
}

// ============================================
// 5. Example Usage
// ============================================

function exampleModules(): void {
  console.log('='.repeat(50));
  console.log('📦 TERRAFORM MODULES');
  console.log('='.repeat(50));

  // Module structure
  console.log('\n1️⃣ Module Structure:\n');
  console.log('   main.tf      - Resources');
  console.log('   variables.tf - Inputs');
  console.log('   outputs.tf   - Outputs');

  // Module sources
  console.log('\n2️⃣ Module Sources:\n');
  console.log('   Local:    ./modules/test-runner');
  console.log('   Registry: terraform-aws-modules/vpc/aws');
  console.log('   Git:      git::https://github.com/org/repo.git');

  // Using modules
  console.log('\n3️⃣ Using Modules:\n');
  const manager = new ModuleManager();
  console.log(`   module "runners" { source = "./modules/test-runner" }`);
  console.log(`   Output: ${manager.getOutputReference('runners', 'public_ips')}`);

  // Benefits
  console.log('\n4️⃣ Benefits:\n');
  console.log('   • Code reuse');
  console.log('   • Encapsulation');
  console.log('   • Versioning');
  console.log('   • Testing');
}

// Run example
exampleModules();

/**
 * EXERCISE:
 * 1. Create test-runner module
 * 2. Define input variables
 * 3. Define outputs
 * 4. Use module in main config
 * 5. Use registry module
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you version modules?
 * A1: For registry modules: version = "5.0.0"
 *     For Git modules: ?ref=v1.0.0
 *     Always pin versions in production.
 *
 * Q2: How do you pass data between modules?
 * A2: Use outputs from one module as inputs to another.
 *     module.vpc.vpc_id → module.runners.vpc_id
 */

/**
 * LEARNING:
 * - Modules encapsulate related resources
 * - Variables provide module inputs
 * - Outputs expose module data
 * - Version pinning ensures stability
 *
 * ONE LINER:
 * "Modules: Reusable infrastructure building blocks."
 */

export { ModuleManager, MODULE_STRUCTURE, USING_MODULE_TF };
