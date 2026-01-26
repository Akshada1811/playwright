/**
 * Lab 1207: Terraform Resource Creation
 *
 * CONCEPT:
 * Resources are the most important element in Terraform. Each resource
 * block describes one or more infrastructure objects like EC2 instances,
 * S3 buckets, or Kubernetes deployments.
 *
 * BULLET POINTS:
 * - Resource blocks and syntax
 * - Resource dependencies
 * - Count and for_each
 * - Lifecycle rules
 * - Data sources
 *
 * EXAMPLES:
 * - EC2 instances for test runners
 * - S3 buckets for test artifacts
 * - VPC for test network
 */

// ============================================
// 1. Basic Resource Syntax
// ============================================

const EC2_RESOURCE_TF = `
# EC2 Instance for Test Runner
resource "aws_instance" "test_runner" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = var.instance_type
  subnet_id     = aws_subnet.test_subnet.id

  vpc_security_group_ids = [aws_security_group.test_runner_sg.id]
  key_name               = aws_key_pair.test_key.key_name

  root_block_device {
    volume_size = 50
    volume_type = "gp3"
  }

  user_data = <<-EOF
    #!/bin/bash
    apt-get update
    apt-get install -y docker.io nodejs npm
    npm install -g playwright
    npx playwright install --with-deps
  EOF

  tags = {
    Name = "test-runner-\${var.environment}"
    Role = "playwright-runner"
  }
}
`;

// ============================================
// 2. Multiple Resources with count
// ============================================

const COUNT_RESOURCE_TF = `
# Multiple Test Runners using count
resource "aws_instance" "test_runner" {
  count = var.runner_count

  ami           = data.aws_ami.ubuntu.id
  instance_type = var.instance_type
  subnet_id     = element(aws_subnet.test_subnet[*].id, count.index)

  tags = {
    Name = "test-runner-\${count.index + 1}"
  }
}

# Access individual instances
output "first_runner_ip" {
  value = aws_instance.test_runner[0].public_ip
}

# Access all instances
output "all_runner_ips" {
  value = aws_instance.test_runner[*].public_ip
}
`;

// ============================================
// 3. Dynamic Resources with for_each
// ============================================

const FOR_EACH_RESOURCE_TF = `
# Test environments using for_each
variable "environments" {
  type = map(object({
    instance_type = string
    runner_count  = number
  }))
  default = {
    dev = {
      instance_type = "t3.small"
      runner_count  = 1
    }
    staging = {
      instance_type = "t3.medium"
      runner_count  = 2
    }
    prod = {
      instance_type = "t3.large"
      runner_count  = 5
    }
  }
}

resource "aws_instance" "test_runner" {
  for_each = var.environments

  ami           = data.aws_ami.ubuntu.id
  instance_type = each.value.instance_type

  tags = {
    Name        = "test-runner-\${each.key}"
    Environment = each.key
  }
}

# Access specific environment
output "staging_runner_ip" {
  value = aws_instance.test_runner["staging"].public_ip
}
`;

// ============================================
// 4. Resource Dependencies
// ============================================

const DEPENDENCIES_TF = `
# Implicit dependency (reference)
resource "aws_vpc" "test_vpc" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_subnet" "test_subnet" {
  vpc_id     = aws_vpc.test_vpc.id  # Implicit dependency
  cidr_block = "10.0.1.0/24"
}

# Explicit dependency
resource "aws_instance" "test_runner" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.medium"
  subnet_id     = aws_subnet.test_subnet.id

  depends_on = [
    aws_internet_gateway.test_igw  # Explicit dependency
  ]
}
`;

// ============================================
// 5. Lifecycle Rules
// ============================================

const LIFECYCLE_TF = `
# Resource with lifecycle rules
resource "aws_instance" "test_runner" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = var.instance_type

  lifecycle {
    # Prevent destruction
    prevent_destroy = false

    # Create new before destroying old
    create_before_destroy = true

    # Ignore changes to specific attributes
    ignore_changes = [
      tags["LastUpdated"],
      user_data,
    ]

    # Replace when any of these change
    replace_triggered_by = [
      aws_security_group.test_runner_sg.id
    ]
  }
}
`;

// ============================================
// 6. Resource Manager
// ============================================

interface ResourceConfig {
  type: string;
  name: string;
  attributes: Record<string, any>;
  count?: number;
  forEach?: string;
  dependsOn?: string[];
}

class ResourceManager {
  // Generate resource block
  generateResource(config: ResourceConfig): string {
    const countLine = config.count ? `\n  count = ${config.count}` : '';
    const forEachLine = config.forEach ? `\n  for_each = ${config.forEach}` : '';
    const dependsOnLine = config.dependsOn?.length
      ? `\n  depends_on = [${config.dependsOn.join(', ')}]`
      : '';

    const attributes = Object.entries(config.attributes)
      .map(([k, v]) => `  ${k} = ${typeof v === 'string' ? `"${v}"` : v}`)
      .join('\n');

    return `
resource "${config.type}" "${config.name}" {${countLine}${forEachLine}
${attributes}${dependsOnLine}
}`;
  }
}

// ============================================
// 7. Example Usage
// ============================================

function exampleResourceCreation(): void {
  console.log('='.repeat(50));
  console.log('🏗️ TERRAFORM RESOURCE CREATION');
  console.log('='.repeat(50));

  // Resource syntax
  console.log('\n1️⃣ Resource Syntax:\n');
  console.log('   resource "TYPE" "NAME" { ... }');
  console.log('   Example: resource "aws_instance" "test_runner"');

  // Count vs for_each
  console.log('\n2️⃣ Multiple Resources:\n');
  console.log('   count    - Create N identical resources');
  console.log('   for_each - Create resources from map/set');

  // Dependencies
  console.log('\n3️⃣ Dependencies:\n');
  console.log('   Implicit: Reference another resource');
  console.log('   Explicit: depends_on = [resource.name]');

  // Lifecycle
  console.log('\n4️⃣ Lifecycle Rules:\n');
  console.log('   prevent_destroy - Block deletion');
  console.log('   create_before_destroy - Zero downtime');
  console.log('   ignore_changes - Skip attribute updates');
}

// Run example
exampleResourceCreation();

/**
 * EXERCISE:
 * 1. Create EC2 instance resource
 * 2. Use count for multiple instances
 * 3. Implement for_each for environments
 * 4. Add lifecycle rules
 * 5. Define resource dependencies
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: When should you use count vs for_each?
 * A1: Use count for identical resources (same config).
 *     Use for_each for resources with different configs.
 *     for_each is safer (doesn't reorder on changes).
 *
 * Q2: How do you handle resource dependencies?
 * A2: Implicit: Reference resource attributes.
 *     Explicit: Use depends_on for hidden dependencies.
 *     Terraform automatically determines order.
 */

/**
 * LEARNING:
 * - Resources define infrastructure objects
 * - count creates multiple identical resources
 * - for_each creates resources from collections
 * - Lifecycle rules control resource behavior
 *
 * ONE LINER:
 * "Resources: The building blocks of your infrastructure."
 */

export { ResourceManager, EC2_RESOURCE_TF, FOR_EACH_RESOURCE_TF };
